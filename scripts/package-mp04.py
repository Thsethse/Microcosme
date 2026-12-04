#!/usr/bin/env python3
"""Build a relocatable GitHub Pages package from one exact source commit."""

import argparse
from hashlib import sha256
from pathlib import Path, PurePosixPath
import json
import posixpath
import re
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
ENTRY = "preview/mp04-dev/index.html"
ARCHIVES = ("preview/bio-socle-02-r01/", "preview/mp03-r02/")
ASSETS = "preview/v4-i1/assets/forest/"
REFERENCES = {
    ".html": re.compile(r"""\b(?:src|href)=["']([^"'#]+)["']"""),
    ".css": re.compile(r"""\burl\(\s*["']?([^)"'#]+)["']?\s*\)"""),
    ".mjs": re.compile(r"""\b(?:from\s+|import\s*\(\s*|import\s+)["'](\.[^"']+)["']"""),
}
REFERENCES[".js"] = REFERENCES[".mjs"]
STRICT_SCRIPT = re.compile(r"""\b(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']""")
EXTERNAL_HTML_ASSET = re.compile(
    r"""<(?:script|img|link|source|video|audio|iframe)\b[^>]*?\b(?:src|href)=["'](?:https?:|//)""",
    re.IGNORECASE,
)
START = """<!doctype html>
<html lang="fr">
<meta charset="utf-8">
<title>La première souche · Microcosme</title>
<meta http-equiv="refresh" content="0;url=./preview/mp04-dev/">
<p><a href="./preview/mp04-dev/">Ouvrir La première souche</a></p>
</html>
""".encode()


def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])


def collect(revision, entry, *, read_blob=None, strict=False):
    tracked = set(git("ls-tree", "-r", "--name-only", revision).decode().splitlines())
    pending = [entry, *(path for path in sorted(tracked) if path.startswith((*ARCHIVES, ASSETS)))]
    files = {}
    references = {}
    while pending:
        path = pending.pop()
        if path in files:
            continue
        if path not in tracked:
            raise ValueError(f"Dépendance absente du commit {revision}: {path}")
        content = read_blob(path) if read_blob else git("show", f"{revision}:{path}")
        files[path] = content
        pattern = REFERENCES.get(PurePosixPath(path).suffix)
        if not pattern or (not strict and path.startswith(ARCHIVES)):
            continue
        resolved = set()
        source = content.decode()
        suffix = PurePosixPath(path).suffix
        if strict and suffix == ".html" and (EXTERNAL_HTML_ASSET.search(source) or re.search(r"<base\b", source, re.I)):
            raise ValueError(f"Dépendance HTML externe ou base imposée : {path}")
        script = strict and suffix in {".js", ".mjs"}
        for reference in (STRICT_SCRIPT if script else pattern).findall(source):
            if script and not reference.startswith(("./", "../")):
                raise ValueError(f"Import non relatif dans {path} : {reference!r}")
            if strict and suffix == ".css" and "://" in reference:
                raise ValueError(f"Dépendance CSS externe dans {path} : {reference!r}")
            if strict and reference.startswith("/"):
                raise ValueError(f"Chemin absolu incompatible avec une preview isolée : {path} → {reference!r}")
            if reference.startswith(("/", "#", "data:", "blob:")) or "://" in reference:
                continue
            clean = reference.split("?")[0]
            relative = posixpath.normpath(posixpath.join(posixpath.dirname(path), clean))
            if (clean if strict else reference).endswith("/"):
                relative += "/index.html"
            resolved.add(relative)
        if path == "preview/mp03-dev/map.mjs":
            resolved.update(p for p in tracked if p.startswith(ASSETS))
        references[path] = sorted(resolved)
        pending.extend(sorted(resolved - files.keys()))
    return files, references


def package(revision, output, edition):
    revision = git("rev-parse", "--verify", revision + "^{commit}").decode().strip()
    if edition == "mp05-r01":
        entry_path = "preview/mp05-dev/index.html"
        mission = "MP05-R01"
        technical_base = "fb6225869d8aaba7d9d682ec712977b3e7cddbe8"
        documentary_commit = "16f8cb63f4c4690b4edf8f811d42ebb9e3ebda39"
        startup = START.replace(b"mp04-dev", b"mp05-dev").replace(
            "La première souche".encode(), "L’autonomie des fondateurs".encode())
    else:
        second = edition == "r02"
        entry_path = ENTRY.replace("mp04-dev", "mp04-r02-dev") if second else ENTRY
        mission = "MP04-" + edition.upper()
        technical_base = ("c0aa75b6c7b8223a2e4e8f170218314813f0971f" if second else
                          "3b80f9e9233028c365fbf192790efaead8247b29")
        documentary_commit = ("4532a4091076b92d198ad932b9640cd09a6d04fb" if second else
                              "8c59a7e03aa7688ee5a2c81095d3cb34173ea150")
        startup = (START.replace(b"mp04-dev", b"mp04-r02-dev")
                   .replace("La première souche".encode(), "Le sanctuaire de la création".encode())
                   if second else START)
    files, references = collect(revision, entry_path)
    names = set(files)
    files["index.html"] = startup
    digest = lambda content: sha256(content).hexdigest()
    manifest = {
        "mission": mission,
        "sourceCommit": revision,
        "technicalBase": technical_base,
        "documentaryCommit": documentary_commit,
        "startup": "index.html",
        "sourceEntry": entry_path,
        "publishDirectory": f"preview/{mission.lower()}/",
        "runtimeDependencies": "JavaScript, CSS, HTML et SVG statiques du dépôt. Aucun paquet tiers à installer.",
        "requirements": ["IndexedDB", "Web Locks", "Web Crypto", "Canvas 2D", "modules ES"],
        "archivedEntries": [prefix + "index.html" for prefix in ARCHIVES],
        "references": references,
        "files": [
            {
                "path": path, "sourcePath": path if path in names else None,
                "bytes": len(content), "sha256": digest(content),
            }
            for path, content in sorted(files.items())
        ],
    }
    files["version.json"] = json.dumps(manifest, indent=2, ensure_ascii=False).encode() + b"\n"
    output.mkdir(parents=True, exist_ok=True)
    archive = output / f"microcosme-{mission.lower()}.zip"
    with ZipFile(archive, "w", compression=ZIP_DEFLATED) as zipped:
        for path, content in sorted(files.items()):
            entry = ZipInfo(path, (1980, 1, 1, 0, 0, 0))
            entry.compress_type = ZIP_DEFLATED
            entry.external_attr = 0o644 << 16
            zipped.writestr(entry, content)
    with ZipFile(archive) as zipped:
        assert zipped.testzip() is None
        assert set(zipped.namelist()) == files.keys()
        for item in manifest["files"]:
            assert digest(zipped.read(item["path"])) == item["sha256"]
    (output / "version.json").write_bytes(files["version.json"])
    (output / "SHA256SUMS").write_text(f"{digest(archive.read_bytes())}  {archive.name}\n"
                                    f"{digest(files['version.json'])}  version.json\n")
    print(f"{archive}: {len(files)} fichiers, commit {revision}, SHA-256 {digest(archive.read_bytes())}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("revision")
    parser.add_argument("output", type=Path)
    parser.add_argument("--edition", choices=["r01", "r02", "mp05-r01"], default="r01")
    args = parser.parse_args()
    package(args.revision, args.output, args.edition)
