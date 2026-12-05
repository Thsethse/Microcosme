#!/usr/bin/env python3
"""Trusted tooling. Candidate files are read as Git blobs and never executed here."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import importlib.util
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import tempfile
import time
from urllib.parse import quote
from urllib.request import urlopen
from zipfile import BadZipFile, ZIP_DEFLATED, ZipFile, ZipInfo

REPO = "Thsethse/Microcosme"
CI = ".github/workflows/tests.yml"
WORKFLOW_ID = 414558104
PAGES = "https://thsethse.github.io/Microcosme/"
ROOT = Path(__file__).resolve().parents[2]
BOOTSTRAP = Path(__file__).with_name("approvals.json")
SHA = re.compile(r"[0-9a-f]{40}")
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
ENTRY = re.compile(r"preview/[a-z0-9][a-z0-9-]*/index\.html")
STATIC = {".html", ".js", ".mjs", ".css", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif",
          ".avif", ".woff", ".woff2", ".json", ".txt", ".ico", ".mp3", ".ogg", ".mp4"}
LIMIT = 48 * 1024 * 1024
FILE_LIMIT = 2500
SYNTAX = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9_ .-]*")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def git(*args, **kwargs):
    return subprocess.check_output(["git", "-C", str(ROOT), *args], **kwargs)


def api(path):
    return json.loads(subprocess.check_output(["gh", "api", f"repos/{REPO}/{path}"]))


def digest(data):
    return sha256(data).hexdigest()


def number(value):
    require(type(value) is int and value > 0, "Identifiant numérique invalide.")
    return value


def approval(value, bootstrap=False):
    keys = {"pr", "sha", "version", "entry"}
    if bootstrap:
        keys.add("legacy_run")
    require(isinstance(value, dict) and value.keys() == keys, "Schéma d’autorisation PPLE invalide.")
    number(value["pr"])
    for key, pattern, limit in [("sha", SHA, 40), ("version", SLUG, 48), ("entry", ENTRY, 100)]:
        field = value[key]
        require(isinstance(field, str) and len(field) <= limit and pattern.fullmatch(field),
                f"Champ d’autorisation invalide · {key}.")
    if bootstrap:
        number(value["legacy_run"])
    return value


def approvals():
    bootstrap = [approval(item, True) for item in json.loads(BOOTSTRAP.read_bytes())]
    operator = [approval(item) for item in json.loads(os.getenv("PPLE_APPROVALS") or "[]")]
    result = {(item["pr"], item["sha"]): item for item in bootstrap + operator}
    require(len(result) == len(bootstrap + operator), "Autorisation PPLE en double.")
    return list(result.values())


def authorize(run, jobs, pr, entry):
    sha = entry["sha"]
    require(run["workflow_id"] == WORKFLOW_ID and run["path"] == CI and run["event"] == "pull_request",
            "Le run ne provient pas du workflow de non-régression sur PR.")
    require(run["status"] == "completed" and run["conclusion"] == "success", "CI incomplète ou en échec.")
    require(run["head_sha"] == sha and pr["head"]["sha"] == sha, "SHA de la CI ou de la PR différent du SHA autorisé.")
    require(run["head_repository"]["full_name"] == REPO and pr["head"]["repo"]["full_name"] == REPO and
            pr["base"]["repo"]["full_name"] == REPO and pr["base"]["ref"] == "main" and
            pr["state"] == "open" and pr["number"] == entry["pr"] and pr["head"]["ref"] == run["head_branch"],
            "Provenance de PR invalide.")
    require(any(p["number"] == pr["number"] and p["head"]["sha"] == sha and p["base"]["ref"] == "main"
                for p in run["pull_requests"]), "Cette exécution n’est pas liée à la PR et au SHA autorisés.")
    results = [job for job in jobs if job["name"] == "tests"]
    require(len(results) == 1 and results[0]["conclusion"] == "success", "Job technique manquant ou en échec.")
    required = {"Run npm ci", "Run npm test", "Run npm run test:browser"}
    if run["id"] != entry.get("legacy_run"):
        required.add("Vérifier le SHA testé")
    passed = {step["name"] for step in results[0]["steps"] if step["conclusion"] == "success"}
    require(required <= passed, "Une étape technique obligatoire manque ou a échoué.")


def target(run_id, requested_pr=None, requested_sha=None):
    run = api(f"actions/runs/{number(run_id)}")
    choices = [item for item in approvals() if item["sha"] == run["head_sha"] and
               any(p["number"] == item["pr"] for p in run["pull_requests"])]
    if requested_pr is not None:
        require(SHA.fullmatch(requested_sha or ""), "La reprise exige un SHA complet.")
        require(requested_sha == run["head_sha"], "SHA demandé différent du SHA de la CI.")
        choices = [item for item in choices if item["pr"] == requested_pr]
        require(choices, "Aucune autorisation pour cette reprise.")
    if not choices:
        print("Run terminé sans livraison PPLE autorisée.")
        return None
    require(len(choices) == 1, "Plusieurs autorisations pour le même run.")
    entry = choices[0]
    pr = api(f"pulls/{entry['pr']}")
    jobs = api(f"actions/runs/{run_id}/attempts/{number(run['run_attempt'])}/jobs?per_page=100")["jobs"]
    authorize(run, jobs, pr, entry)
    return {**entry, "run": run_id, "attempt": run["run_attempt"]}


def destination(release):
    name = f"{release['version']}-pr{release['pr']}-{release['sha']}"
    return "preview/pple/" + name


def safe_path(path):
    parts = PurePosixPath(path).parts
    require(parts and "/".join(parts) == path and len(path) <= 235 and
            all(SYNTAX.fullmatch(part) and not part.endswith((".", " ")) for part in parts) and
            PurePosixPath(path).suffix.lower() in STATIC,
            "Chemin statique invalide · " + repr(path))
    return path


def collector():
    # Filename kept for compatibility with the earlier MP04/MP05 CLI.
    spec = importlib.util.spec_from_file_location("legacy_packager", ROOT / "scripts/package-mp04.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def collect_files(revision, entry):
    require(git("rev-parse", "--verify", revision + "^{commit}").decode().strip() == revision, "SHA Git absent.")
    tracked = {}
    for record in git("ls-tree", "-rlz", revision).split(b"\0"):
        if not record:
            continue
        metadata, raw_path = record.split(b"\t", 1)
        mode, _, _, length = metadata.decode().split()
        tracked[raw_path.decode()] = (mode, length)

    byte_count = 0

    def read_blob(path):
        nonlocal byte_count
        safe_path(path)
        mode, length = tracked[path]
        require(mode in {"100644", "100755"}, "Blob statique non admissible · " + path)
        byte_count += int(length)
        require(byte_count <= LIMIT, "Paquet trop volumineux.")
        return git("show", f"{revision}:{path}")

    return collector().collect(revision, entry, read_blob=read_blob, strict=True)


def launcher(entry):
    startup = "./" + entry.removesuffix("index.html")
    return ('<!doctype html>\n<html lang="fr"><meta charset="utf-8"><title>Microcosme</title>'
            f'<meta http-equiv="refresh" content="0;url={startup}">'
            f'<a href="{startup}">Ouvrir Microcosme</a>\n').encode()


def build(release, output, *, manifest_fields=None, prepare_files=None, compression=ZIP_DEFLATED):
    revision = release["sha"]
    files, references = collect_files(revision, release["entry"])
    if prepare_files:
        prepare_files(files, references)
    require("index.html" not in files and "version.json" not in files, "Collision avec le lanceur ou le manifeste.")
    require(len(files) <= FILE_LIMIT and sum(map(len, files.values())) <= LIMIT, "Paquet trop volumineux.")
    files["index.html"] = launcher(release["entry"])
    manifest = {
        "schema": "microcosme.pple.v1", "version": release["version"], "pr": release["pr"],
        "sourceCommit": revision, "sourceEntry": release["entry"],
        "directory": destination(release), "references": references,
        "files": [{"path": path, "bytes": len(data), "sha256": digest(data)} for path, data in sorted(files.items())],
    }
    if manifest_fields:
        manifest.update(manifest_fields)
    require(len(files) == len({name.casefold() for name in files}), "Collision entre chemins statiques.")
    files["version.json"] = (json.dumps(manifest, ensure_ascii=False, sort_keys=True, indent=2) + "\n").encode()
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, "w", compression=compression) as archive:
        for path, data in sorted(files.items()):
            item = ZipInfo(path)
            item.compress_type = compression
            item.external_attr = 0o100644 << 16
            archive.writestr(item, data)
    return manifest


def read_bundle(path):
    with ZipFile(path) as archive:
        infos = archive.infolist()
        require(len(infos) <= FILE_LIMIT + 2 and sum(i.file_size for i in infos) <= LIMIT + 2 * 1024 * 1024,
                "Taille du paquet hors limites.")
        names = [safe_path(i.filename) for i in infos]
        require(len(set(n.casefold() for n in names)) == len(names), "Entrées dupliquées dans le paquet.")
        require(all(i.external_attr >> 16 == 0o100644 for i in infos), "Entrée non régulière dans le paquet.")
        files = {name: archive.read(name) for name in names}
    return files


def validated_bundle(path):
    files = read_bundle(path)
    manifest = json.loads(files["version.json"])
    require(manifest["schema"] == "microcosme.pple.v1", "Version de manifeste inconnue.")
    require(approval({"pr": manifest["pr"], "sha": manifest["sourceCommit"],
                      "version": manifest["version"], "entry": manifest["sourceEntry"]}),
            "Provenance du manifeste invalide.")
    require(destination({"pr": manifest["pr"], "sha": manifest["sourceCommit"], "version": manifest["version"]})
            == manifest["directory"], "Destination de manifeste invalide.")
    require(manifest["sourceEntry"] in files and "index.html" in files, "Point d’entrée absent.")
    require([{"path": name, "bytes": len(data), "sha256": digest(data)}
             for name, data in sorted(files.items()) if name != "version.json"] == manifest["files"],
            "Contenu différent du manifeste.")
    require(all(dep in files for deps in manifest["references"].values() for dep in deps), "Dépendance manquante.")
    return manifest, files


def output(**values):
    if os.getenv("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as out:
            for key, value in values.items():
                print(f"{key}={value}", file=out)
    else:
        print(json.dumps(values))


def create_commit(bundle, base, expected):
    manifest, files = validated_bundle(bundle)
    dest = manifest["directory"]
    require(dest == expected, "Dossier différent de la destination autorisée.")
    existing = git("ls-tree", "-rz", base, "--", dest).split(b"\0")
    current = {}
    for entry in filter(None, existing):
        head, name = entry.split(b"\t")
        mode, _, blob = head.decode().split()
        current[name.decode()] = (mode, blob)
    # Retry never overwrites a path, even if only one file differs.
    if current:
        require(set(current) == {dest + "/" + name for name in files} and
                all(mode == "100644" and git("cat-file", "blob", oid) == files[name.removeprefix(dest + "/")]
                    for name, (mode, oid) in current.items()), "Collision avec une preview existante.")
        commit = git("log", "--diff-filter=A", "--format=%H", "-1", base, "--", dest + "/version.json").decode().strip()
        require(SHA.fullmatch(commit), "Commit de publication antérieur introuvable.")
        return commit, False

    with tempfile.TemporaryDirectory() as work:
        env = {**os.environ, "GIT_INDEX_FILE": str(Path(work) / "index")}
        git("read-tree", base, env=env)
        rows = []
        for name, data in sorted(files.items()):
            blob = git("hash-object", "-w", "--stdin", input=data).decode().strip()
            rows.append(f"100644 {blob}\t{dest}/{name}".encode())
        git("update-index", "-z", "--index-info", input=b"\0".join(rows) + b"\0", env=env)
        tree = git("write-tree", env=env).decode().strip()
    changes = git("diff-tree", "--no-commit-id", "-r", "--name-status", "-z", base, tree).split(b"\0")[:-1]
    require(dict(zip(changes[1::2], changes[::2])) == {f"{dest}/{name}".encode(): b"A" for name in files},
            "La publication modifierait des fichiers existants ou hors dossier.")
    commit = git("-c", "user.name=Microcosme PPLE", "-c", "user.email=pple@users.noreply.github.com",
                 "commit-tree", tree, "-p", base, "-m", f"Publier {manifest['version']} (PR #{manifest['pr']})").decode().strip()
    return commit, True


def fetch_verified(url, data):
    with urlopen(url, timeout=20) as response:
        require(response.status == 200 and response.url == url and response.read(len(data) + 1) == data,
                "Contenu public différent · " + url)


def public_ready(bundle, commit):
    manifest, files = validated_bundle(bundle)
    require(SHA.fullmatch(commit), "SHA de publication invalide.")
    url = PAGES + manifest["directory"] + "/"
    pages = api("pages")
    require(pages["html_url"] == PAGES and pages["build_type"] == "legacy" and
            pages["source"] == {"branch": "main", "path": "/"}, "Configuration Pages différente de la référence.")
    for _ in range(45):
        deploys = api(f"actions/workflows/414030832/runs?head_sha={commit}&per_page=20")["workflow_runs"]
        latest = next(iter(deploys), None)
        if latest and latest["status"] == "completed":
            require(latest["conclusion"] == "success", f"Échec du déploiement Pages · {latest['html_url']}")
            try:
                fetch_verified(url + "version.json", files["version.json"])
            except (OSError, ValueError):
                time.sleep(10)
                continue
            with ThreadPoolExecutor(max_workers=8) as pool:
                list(pool.map(lambda name: fetch_verified(url + quote(name), files[name]), files))
            return url + manifest["sourceEntry"].removesuffix("index.html"), latest["html_url"]
        time.sleep(10)
    raise ValueError("Déploiement ou propagation Pages non confirmé dans le délai.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["prepare", "extract", "commit", "public"])
    parser.add_argument("bundle", type=Path)
    parser.add_argument("--run", type=int)
    parser.add_argument("--pr", type=int)
    parser.add_argument("--sha")
    parser.add_argument("--base")
    parser.add_argument("--published")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    if args.command in {"prepare", "commit"}:
        release = target(args.run, args.pr, args.sha)
        if not release:
            output(eligible="false")
            return
        if args.command == "prepare":
            build(release, args.bundle)
            output(eligible="true", entry=release["entry"], directory=destination(release), pr=release["pr"],
                   sha=release["sha"], digest=digest(args.bundle.read_bytes()))
        else:
            with tempfile.TemporaryDirectory() as work:
                rebuilt = Path(work) / "reference.zip"
                build(release, rebuilt)
                require(validated_bundle(rebuilt) == validated_bundle(args.bundle),
                        "Paquet différent du Git autorisé.")
            site = api("pages")
            require(site["build_type"] == "legacy" and site["source"] == {"branch": "main", "path": "/"} and
                    site["html_url"] == PAGES, "Configuration Pages différente de la source main attendue.")
            commit, push = create_commit(args.bundle, args.base, destination(release))
            output(commit=commit, push=str(push).lower())
    elif args.command == "extract":
        manifest, files = validated_bundle(args.bundle)
        root = args.output / manifest["directory"]
        require(re.fullmatch(r"preview/pple/[a-z0-9-]+", manifest["directory"]), "Dossier de paquet invalide.")
        root.mkdir(parents=True, exist_ok=False)
        for name, data in files.items():
            dest = root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
    else:
        url, pages_run = public_ready(args.bundle, args.published)
        output(url=url, pages_run=pages_run)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, OSError, BadZipFile, subprocess.SubprocessError) as failure:
        print("PPLE · " + str(failure).replace("\n", " ").replace("\r", " "), file=sys.stderr)
        sys.exit(1)
