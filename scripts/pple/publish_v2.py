#!/usr/bin/env python3
"""PPLE-02. Seulement le code de main s'exécute dans les jobs d'orchestration."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import subprocess
import sys
import time
from urllib.parse import quote
from urllib.request import urlopen
from zipfile import BadZipFile, ZIP_STORED

import publish as pple

DECLARATION = "pple-preview.json"
STORAGE = "isolated-v1"
SCHEMA = "microcosme.pple.v2"
RELEASE = re.compile(r"pple-v2-pr([1-9][0-9]*)-([0-9a-f]{40})")
STATUS = "pple-02-status.json"
HISTORICAL_MAIN = "43ae29d262d593fccecd38b55656f41506075165"
MO = 1_000_000
LEGACY = {
    "pr": 106, "sha": "5c1f12c6ce7ab2647e0f536cea832ac7d474eacc",
    "version": "mp06-r02", "entry": "preview/mp06-dev/index.html", "run": 47459260330,
}
EMBEDDED_STORAGE = "mp06-embedded-r02"
EMBEDDED_SOURCE_INVENTORY = "426928940bbb874c293fea804877658fc51591a74eb981d4494922329670a093"
MP03_KEY = "microcosme-mp03-r01"
BIO_KEY = "microcosme.bio-maquillage-01.compositions"
EMBEDDED_FILES = {
    "preview/mp03-r02/saves.mjs":
        ("681d14d378438bed4e5c44463d10d510828e5e6d5c92b54686b022ea3584c51c", "mp03",
         MP03_KEY, "Base IndexedDB et verrou Web Locks dérivé du nom de la base."),
    "preview/bio-socle-02-r01/atelier-3a8c725f830abf21.js":
        ("3a8c725f830abf21af56fe0e001bed23dbae8514b6f5139956eb29fcd1e86d23", "bio",
         BIO_KEY, "Bibliothèque des compositions de l’atelier BIO incluse dans le paquet."),
    "preview/bio-socle-02-r01/atelier-6d1c9e65da52b558.js":
        ("6d1c9e65da52b558c9d33edc94c14556b4722cb945eb8b94a1090b8cae758a41", "bio",
         BIO_KEY, "Bibliothèque des compositions localStorage de l’entrée jouable BIO."),
}


def api(path, *args, data=None, raw=False):
    command = ["gh", "api", f"repos/{pple.REPO}/{path}", *args]
    if data is not None:
        command += ["--input", "-"]
    result = subprocess.check_output(command, input=json.dumps(data).encode() if data is not None else None)
    return result if raw else json.loads(result)


def json_bytes(data):
    return json.dumps(data, sort_keys=True, ensure_ascii=False, indent=2).encode() + b"\n"


def valid_sha(value):
    pple.require(isinstance(value, str) and pple.SHA.fullmatch(value), "SHA complet requis.")
    return value


def fetch(sha):
    pple.git("fetch", "--no-tags", "origin", valid_sha(sha), stderr=subprocess.DEVNULL)
    pple.require(pple.git("rev-parse", "FETCH_HEAD").decode().strip() == sha, "Git a retourné un autre SHA.")


def regular_blob(sha, path, *, optional=False, limit=None):
    entry = pple.git("ls-tree", "-l", valid_sha(sha), "--", path).decode().split()
    if not entry and optional:
        return None
    pple.require(len(entry) == 5 and entry[0] in {"100644", "100755"} and entry[1] == "blob" and
                 entry[-1] == path, f"Blob régulier requis · {path}")
    if limit is not None:
        pple.require(int(entry[3]) <= limit, f"Blob trop volumineux · {path}")
    return pple.git("cat-file", "blob", entry[2])


def trusted_ci(run, trust):
    pple.require(run["workflow_id"] == pple.WORKFLOW_ID and run["path"] == pple.CI and
                 run["head_repository"]["full_name"] == pple.REPO and
                 run["status"] == "completed" and run["conclusion"] == "success", "CI de confiance réussie requise.")
    candidate = regular_blob(run["head_sha"], pple.CI)
    reference = regular_blob(trust, pple.CI)
    pple.require(candidate == reference, "Définition de la CI modifiée par rapport à main.")
    if run["event"] == "pull_request":
        # Sur pull_request, GitHub charge la définition depuis la fusion de test.
        # Exiger la même définition dans les deux parents du run et dans main.
        base = valid_sha(run["pull_requests"][0]["base"]["sha"])
        fetch(base)
        pple.require(regular_blob(base, pple.CI) == reference and not run.get("referenced_workflows"),
                     "Définition de la CI de fusion différente de main.")
        jobs = api(f"actions/runs/{run['id']}/attempts/{run['run_attempt']}/jobs?per_page=100")["jobs"]
        job = [item for item in jobs if item["name"] == "tests"]
        pple.require(len(job) == 1 and job[0].get("workflow_name") == "Non-régression" and job[0]["head_sha"] == run["head_sha"] and
                     any(step["name"] == "Tester PPLE" and step["conclusion"] == "success" for step in job[0]["steps"]),
                     "Job ou étape PPLE de confiance introuvable.")
        return jobs
    return []


def admission(run, trust, *, requested=None):
    if run["status"] != "completed" or run["conclusion"] != "success":
        pple.require(requested is None, "CI incomplète ou échouée.")
        return {"mode": "skip"}
    if (run.get("head_repository") or {}).get("full_name") != pple.REPO:
        pple.require(requested is None, "Fork refusé.")
        return {"mode": "skip"}
    sha = valid_sha(run["head_sha"])
    if run["event"] == "push" and run["head_branch"] == "main" and requested is None:
        fetch(sha)
        trusted_ci(run, trust)
        return {"mode": "rebuild"}
    pple.require(run["event"] == "pull_request" or requested is None, "La reprise exige un run pull_request.")
    if run["event"] != "pull_request":
        return {"mode": "skip"}
    fetch(sha)
    raw = regular_blob(sha, DECLARATION, optional=True, limit=4096)
    legacy = run["id"] == LEGACY["run"] and sha == LEGACY["sha"]
    if raw is None and not (legacy and requested):
        pple.require(requested is None, f"Déclaration {DECLARATION} absente.")
        return {"mode": "skip"}
    linked = run["pull_requests"]
    pple.require(len(linked) == 1, "Le run doit désigner une seule PR.")
    pr_num = pple.number(linked[0]["number"])
    if requested:
        pple.require(requested == (pr_num, sha), "La PR ou le SHA demandé diffère du run.")
    pr = api(f"pulls/{pr_num}")
    jobs = trusted_ci(run, trust)
    if legacy:
        release = LEGACY
    else:
        declaration = json.loads(raw)
        pple.require(isinstance(declaration, dict) and declaration.keys() == {"version", "entry", "storage"} and
                     declaration["storage"] == STORAGE, "Déclaration ou convention de sauvegarde invalide.")
        release = {"pr": pr_num, "sha": sha, "version": declaration["version"], "entry": declaration["entry"]}
    pple.approval({key: release[key] for key in ("pr", "sha", "version", "entry")})
    pple.authorize(run, jobs, pr, release)
    entry = regular_blob(sha, release["entry"])
    pple.require(bool(entry.strip()), "Entrée statique vide.")
    return {"mode": "preview", **release, "run": run["id"], "attempt": run["run_attempt"]}


def gate(*, strict=True):
    site = api("pages")
    old = api("actions/workflows/pple.yml")
    enabled = site["build_type"] == "workflow" and site["html_url"] == pple.PAGES and old["state"] == "disabled_manually"
    pple.require(enabled or not strict,
                 "Basculement PPLE-02 non confirmé : Pages natif et désactivation de PPLE-01 requis.")
    return enabled


def isolate(files, references):
    name = "pple-storage.js"
    pple.require(name not in files, "Collision avec le module de stockage PPLE.")
    for path in list(files):
        if PurePosixPath(path).suffix.lower() != ".html":
            continue
        code = files[path].decode("utf-8-sig")
        relative = posixpath.relpath(name, start=posixpath.dirname(path))
        tag = f'<script src="{relative}"></script>\n'
        doctype = re.match(r"\s*<!doctype\s+html\s*>", code, re.IGNORECASE)
        pple.require(doctype or not re.match(r"\s*<!doctype", code, re.I), "Doctype non pris en charge.")
        offset = doctype.end() if doctype else 0
        files[path] = (code[:offset] + "\n" + tag + code[offset:]).encode()
        references[path] = sorted(set(references.get(path, [])) | {name})
    files[name] = Path(__file__).with_name("storage.js").read_bytes()
    references[name] = []


def is_embedded_release(release):
    # La correction n’est autorisée que pour le quadruplet et le run contractuels.
    if release["sha"] != LEGACY["sha"] and release["run"] != LEGACY["run"]:
        return False
    pple.require(all(release[key] == value for key, value in LEGACY.items()),
                 "Identité de la correction MP06-R02 différente de l’autorisation.")
    return True


def embedded_inventory(files):
    return pple.digest(json_bytes({name: pple.digest(data) for name, data in files.items()}))


def embedded_transformations(files, *, validate=False):
    inventory = {name: data for name, data in files.items() if name not in {"index.html", "version.json"}}
    records = []
    for path, (original, copy, key, reason) in sorted(EMBEDDED_FILES.items()):
        namespace = f"pple02:pr{LEGACY['pr']}:{LEGACY['sha']}:{copy}:"
        isolated = namespace + key
        old, new = f'"{key}"'.encode(), f'"{isolated}"'.encode()
        data = inventory[path]
        if validate:
            pple.require(data.count(new) == 1, f"Identifiant isolé inattendu · {path}")
            before, after = data.replace(new, old), data
            inventory[path] = before
        else:
            pple.require(data.count(old) == 1, f"Identifiant source inattendu · {path}")
            before, after = data, data.replace(old, new)
        pple.require(pple.digest(before) == original, f"Blob source inattendu · {path}")
        records.append({"path": path, "beforeSha256": original, "afterSha256": pple.digest(after),
                        "originalKey": key, "isolatedKey": isolated, "reason": reason})
        if not validate:
            files[path] = after
    pple.require(embedded_inventory(inventory) == EMBEDDED_SOURCE_INVENTORY,
                 "Le paquet MP06-R02 contient des fichiers modifiés, absents ou ajoutés hors autorisation.")
    return records


def build(release, path):
    fields = {"schema": SCHEMA, "ci": {"run": release["run"], "attempt": release["attempt"]}, "storage": STORAGE}
    if not is_embedded_release(release):
        return pple.build(release, path, prepare_files=isolate, manifest_fields=fields)

    def adapt(files, _references):
        fields["transformations"] = embedded_transformations(files)

    fields["storage"] = EMBEDDED_STORAGE
    # Une représentation sans compression garantit les mêmes octets du ZIP
    # entre machines, indépendamment de la version de zlib.
    return pple.build(release, path, prepare_files=adapt, manifest_fields=fields, compression=ZIP_STORED)


def bundle(path):
    files = pple.read_bundle(path)
    manifest = json.loads(files["version.json"])
    pple.require(manifest["schema"] == SCHEMA and manifest["ci"].keys() == {"run", "attempt"},
                 "Format d’archive PPLE-02 invalide.")
    for key in ("run", "attempt"):
        pple.number(manifest["ci"][key])
    release = pple.approval({
        "pr": manifest["pr"], "sha": manifest["sourceCommit"],
        "version": manifest["version"], "entry": manifest["sourceEntry"],
    })
    embedded = is_embedded_release({**release, "run": manifest["ci"]["run"]})
    required = {release["entry"], "index.html"}
    if embedded:
        pple.require(manifest["storage"] == EMBEDDED_STORAGE and files["index.html"] == pple.launcher(release["entry"]) and
                     manifest.get("transformations") == embedded_transformations(files, validate=True),
                     "Traçabilité des transformations MP06-R02 invalide.")
    else:
        pple.require(manifest["storage"] == STORAGE and "transformations" not in manifest,
                     "Convention de stockage PPLE-02 invalide.")
        required.add("pple-storage.js")
    pple.require(manifest["directory"] == pple.destination(release) and required <= files.keys(),
                 "Entrée ou destination invalide.")
    expected = [{"path": name, "bytes": len(data), "sha256": pple.digest(data)}
                for name, data in sorted(files.items()) if name != "version.json"]
    pple.require(manifest["files"] == expected and
                 all(name in files and all(dep in files for dep in refs)
                     for name, refs in manifest["references"].items()), "Archive ou dépendance altérée.")
    return manifest, files


def archive_manifest(path, manifest, public_manifest):
    if manifest["storage"] == EMBEDDED_STORAGE:
        # L’empreinte porte sur les octets du ZIP complet. La copie du manifeste
        # dans le ZIP ne peut pas contenir le condensat de sa propre archive.
        return json_bytes({**manifest, "packageSha256": pple.digest(path.read_bytes())})
    return public_manifest


def release_tag(pr, sha):
    return f"pple-v2-pr{pple.number(pr)}-{valid_sha(sha)}"


def inventory():
    rows = api("releases?per_page=100", "--paginate", "--slurp")
    result = {}
    for item in (item for page in rows for item in page):
        tag = item["tag_name"]
        if RELEASE.fullmatch(tag):
            pple.require(tag not in result, "Identité Releases ambiguë.")
            result[tag] = item
    return result


def assets(item):
    rows = api(f"releases/{item['id']}/assets?per_page=100", "--paginate", "--slurp")
    result = {}
    for asset in (asset for page in rows for asset in page):
        name = asset["name"]
        pple.require(name in {"bundle.zip", "version.json"} and name not in result, "Inventaire Releases invalide.")
        if asset["state"] == "starter" and asset["size"] == 0 and item["draft"]:
            # GitHub peut laisser cet espace vide après une erreur de transfert.
            api(f"releases/assets/{asset['id']}", "--method", "DELETE", raw=True)
            continue
        pple.require(asset["state"] == "uploaded", "Fichier Releases incomplet.")
        result[name] = asset
    return result


def read_asset(asset, limit):
    pple.require(0 < asset["size"] <= limit, "Fichier Releases hors limites.")
    data = api(f"releases/assets/{asset['id']}", "-H", "Accept: application/octet-stream", raw=True)
    pple.require(len(data) == asset["size"], "Taille du fichier Releases différente.")
    if asset.get("digest"):
        pple.require(asset["digest"] == "sha256:" + pple.digest(data), "Empreinte Releases différente.")
    return data


def upload_asset(item, name, path):
    url = item["upload_url"].split("{", 1)[0]
    pple.require(url == f"https://uploads.github.com/repos/{pple.REPO}/releases/{item['id']}/assets",
                 "URL de téléversement Releases inattendue.")
    subprocess.check_output(["gh", "api", f"{url}?name={quote(name)}", "--method", "POST",
                             "-H", "Content-Type: application/octet-stream", "--input", str(path)])


def check_tag(tag, sha, *, exists):
    refs = api(f"git/matching-refs/tags/{tag}")
    match = [row["object"] for row in refs if row["ref"] == "refs/tags/" + tag]
    pple.require((not exists and not match) or
                 (len(match) == 1 and match[0]["type"] == "commit" and match[0]["sha"] == sha),
                 "Tag d’archive différent du SHA candidat.")


def archive(release, path, releases):
    tag = release_tag(release["pr"], release["sha"])
    item = releases.get(tag)
    check_tag(tag, release["sha"], exists=bool(item and not item["draft"]))
    if item is None:
        item = api("releases", "--method", "POST", data={
            "tag_name": tag, "target_commitish": release["sha"], "name": tag,
            "body": "Archive jouable PPLE-02 · provenance dans version.json.",
            "draft": True, "prerelease": True, "make_latest": "false",
        })
    pple.require(item["target_commitish"] == release["sha"] and item["prerelease"], "Identité Releases en collision.")
    present = assets(item)
    if not item["draft"]:
        pple.require(present.keys() == {"bundle.zip", "version.json"}, "Archive publiée incomplète.")
        path.write_bytes(read_asset(present["bundle.zip"], pple.LIMIT + 2 * 1024 * 1024))
        manifest, files = bundle(path)
        pple.require(manifest["pr"] == release["pr"] and manifest["sourceCommit"] == release["sha"] and
                     manifest["version"] == release["version"] and manifest["sourceEntry"] == release["entry"] and
                     read_asset(present["version.json"], 2 * 1024 * 1024) == archive_manifest(path, manifest, files["version.json"]),
                     "Archive différente sous la même identité Releases.")
        return
    manifest_path = path.with_name("version.json")
    # Une relance de CI peut changer la tentative. L’archive conserve le premier
    # run attesté, tandis que le déploiement recontrôle la CI courante.
    if "version.json" in present:
        prior = json.loads(read_asset(present["version.json"], 2 * 1024 * 1024))
        release = {**release, **{key: pple.number(prior["ci"][key]) for key in ("run", "attempt")}}
    generated = build(release, path)
    manifest_path.write_bytes(archive_manifest(path, generated, json_bytes(generated)))
    for name, file in (("version.json", manifest_path), ("bundle.zip", path)):
        if name in present:
            existing = read_asset(present[name], pple.LIMIT + 2 * 1024 * 1024)
            if name == "bundle.zip" and existing != file.read_bytes():
                stored = path.with_name("stored.zip")
                stored.write_bytes(existing)
                pple.require(bundle(stored) == bundle(path), "Contenu différent sous la même identité Releases.")
                file.write_bytes(existing)
            pple.require(existing == file.read_bytes(), f"Archive différente sous la même identité · {tag}/{name}")
        else:
            pple.require(item["draft"], "Archive publiée incomplète.")
            upload_asset(item, name, file)
    confirmed = assets(item)
    for name, file in (("version.json", manifest_path), ("bundle.zip", path)):
        pple.require(read_asset(confirmed[name], pple.LIMIT + 2 * 1024 * 1024) == file.read_bytes(),
                     "Archive relue différente.")
    if item["draft"]:
        item = api(f"releases/{item['id']}", "--method", "PATCH", data={
            "draft": False, "prerelease": True, "make_latest": "false",
        })
    check_tag(tag, release["sha"], exists=True)
    releases[tag] = item


def add_file(root, used, name, data):
    parts = PurePosixPath(name).parts
    pple.require(parts and "/".join(parts) == name and not set(parts) & {"..", ".", ".git"} and
                 "\\" not in name and not any(ord(ch) < 32 for ch in name) and not name.startswith("/"),
                 "Chemin du site invalide.")
    for i in range(1, len(parts) + 1):
        parent = "/".join(parts[:i])
        kind = i == len(parts)
        previous = used.get(parent.casefold())
        pple.require(previous is None or (not kind and previous == (parent, False)), f"Collision du site · {name}")
        used[parent.casefold()] = (parent, kind)
    dest = root.joinpath(*parts)
    dest.parent.mkdir(parents=True, exist_ok=True)
    with dest.open("xb") as file:
        file.write(data)
    return len(data)


def limits(size):
    if size >= 800 * MO:
        raise ValueError(f"Garde-fou de 800 Mo atteint · {size} octets. Publication arrêtée.")
    if size >= 700 * MO:
        raise ValueError(f"Arbitrage de conservation requis à partir de 700 Mo · {size} octets.")
    if size >= 500 * MO:
        print(f"Alerte informative : site de {size} octets.", file=sys.stderr)


def protect_history(baseline, main):
    roots = ("preview", "preview-pr7", "preview-v08", "preview-v09")

    def index(sha):
        rows = pple.git("ls-tree", "-rz", valid_sha(sha), "--", *roots).split(b"\0")
        return {name.decode(): info for info, name in (entry.split(b"\t", 1) for entry in rows if entry)}

    published = index(baseline)
    current = index(main)
    missing = sorted(published.keys() - current.keys())
    changed = sorted(name for name, blob in published.items()
                     if name.startswith("preview/pple/") and current.get(name) != blob)
    pple.require(not missing and not changed, f"Historique à préserver dans main · {(missing + changed)[:5]}")


def assemble(main, root, archives):
    root.mkdir(parents=True, exist_ok=False)
    used = {}
    size = 0
    historical = pple.git("ls-tree", "-rlz", valid_sha(main)).split(b"\0")
    # Un seul processus Git pour lire les milliers de fichiers historiques.
    with subprocess.Popen(["git", "-C", str(pple.ROOT), "cat-file", "--batch"],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE) as blobs:
        for record in filter(None, historical):
            info, raw = record.split(b"\t", 1)
            mode, kind, oid, length = info.split()
            name = raw.decode()
            if name.startswith(".github/") or name == ".gitignore":
                continue
            pple.require(kind == b"blob" and mode in {b"100644", b"100755"}, "Objet du site non régulier.")
            blobs.stdin.write(oid + b"\n")
            blobs.stdin.flush()
            pple.require(blobs.stdout.readline().split() == [oid, kind, length], "Lecture Git incohérente.")
            data = blobs.stdout.read(int(length))
            pple.require(len(data) == int(length) and blobs.stdout.read(1) == b"\n", "Blob incomplet.")
            size += add_file(root, used, name, data)
        blobs.stdin.close()
        pple.require(blobs.wait() == 0, "Lecture Git interrompue.")
    if ".nojekyll" not in used:
        add_file(root, used, ".nojekyll", b"")
    receipts = []
    for path in archives:
        manifest, files = bundle(path)
        directory = manifest["directory"]
        for name, data in files.items():
            size += add_file(root, used, directory + "/" + name, data)
        receipts.append({"directory": directory, "entry": manifest["sourceEntry"],
                         "manifest": pple.digest(files["version.json"])})
        if size >= 800 * MO:
            limits(size)
    status = json_bytes({"siteCommit": main, "archives": receipts})
    size += add_file(root, used, STATUS, status)
    limits(size)
    return size, receipts


def download_archives(items, work):
    for tag, item in sorted(items.items()):
        if item["draft"]:
            continue
        # L’inventaire Releases inclut les deux assets. Relire le ZIP suffit
        # lorsque GitHub fournit l’empreinte de l’asset manifeste séparé.
        present = {asset["name"]: asset for asset in item["assets"] if asset["state"] == "uploaded"}
        pple.require(len(item["assets"]) == 2 and present.keys() == {"bundle.zip", "version.json"},
                     "Archive publiée incomplète.")
        path = work / (tag + ".zip")
        path.write_bytes(read_asset(present["bundle.zip"], pple.LIMIT + 2 * 1024 * 1024))
        manifest, files = bundle(path)
        manifest_asset = present["version.json"]
        expected = archive_manifest(path, manifest, files["version.json"])
        digest_matches = manifest_asset["digest"] == "sha256:" + pple.digest(expected) if manifest_asset.get("digest") else (
            read_asset(manifest_asset, 2 * 1024 * 1024) == expected
        )
        pple.require(item["prerelease"] and tag == release_tag(manifest["pr"], manifest["sourceCommit"]) and
                     item["target_commitish"] == manifest["sourceCommit"] and
                     manifest_asset["size"] == len(expected) and digest_matches, "Provenance du paquet archivé incohérente.")
        yield path


def verify(receipt):
    evidence = json.loads(receipt.read_bytes())
    for attempt in range(20):
        try:
            pple.fetch_verified(pple.PAGES + STATUS, evidence["status"].encode())
            break
        except (ValueError, OSError):
            if attempt == 19:
                raise
            time.sleep(10)
    checks = [(item["directory"] + "/version.json", item["manifest"]) for item in evidence["archives"]]
    checks += evidence["files"]

    def check(item):
        path, digest = item
        url = pple.PAGES + quote(path)
        with urlopen(url, timeout=20) as response:
            pple.require(response.status == 200 and response.url == url and
                         pple.digest(response.read(pple.LIMIT + 1)) == digest, f"Empreinte publique différente · {path}")

    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(check, checks))
    pple.output(directory=evidence["directory"], entry=evidence["entry"])


def preflight(plan, work):
    path = work / "preflight.zip"
    build(plan, path)
    manifest, files = bundle(path)
    if manifest["storage"] == EMBEDDED_STORAGE:
        (work / "version.json").write_bytes(archive_manifest(path, manifest, files["version.json"]))
    for name, data in files.items():
        target = work / "preflight" / manifest["directory"] / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    return manifest


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["plan", "assemble", "verify"])
    parser.add_argument("--trust")
    parser.add_argument("--run", type=int)
    parser.add_argument("--pr", type=int)
    parser.add_argument("--sha")
    parser.add_argument("--work", type=Path, required=True)
    args = parser.parse_args()
    args.work.mkdir(parents=True, exist_ok=True)
    plan_path = args.work / "plan.json"
    if args.command == "plan":
        if not gate(strict=args.run is None or args.pr is not None):
            pple.output(mode="skip")
            return
        pple.require((args.pr is None) == (args.sha is None) and (args.pr is None or args.run is not None),
                     "La reprise renseigne ensemble run, PR et SHA.")
        requested = (pple.number(args.pr), valid_sha(args.sha)) if args.pr is not None else None
        plan = admission(api(f"actions/runs/{pple.number(args.run)}"), valid_sha(args.trust),
                         requested=requested) if args.run is not None else {"mode": "rebuild"}
        plan_path.write_bytes(json_bytes(plan))
        if plan["mode"] == "preview":
            manifest = preflight(plan, args.work)
            pple.output(mode="preview", directory=manifest["directory"], entry=manifest["sourceEntry"])
        else:
            pple.output(mode=plan["mode"])
    elif args.command == "assemble":
        gate()
        plan = json.loads(plan_path.read_bytes())
        items = inventory()
        if plan["mode"] == "preview":
            verified = admission(api(f"actions/runs/{plan['run']}"), valid_sha(args.trust),
                                 requested=(plan["pr"], plan["sha"]))
            pple.require(plan == verified, "Admission modifiée avant archivage.")
            archive(verified, args.work / "candidate.zip", items)
        latest_main = api("git/ref/heads/main")["object"]["sha"]
        fetch(latest_main)
        fetch(HISTORICAL_MAIN)
        protect_history(HISTORICAL_MAIN, latest_main)
        site = args.work / "site"
        size, rows = assemble(latest_main, site, download_archives(items, args.work))
        current = next((item for item in rows if plan["mode"] == "preview" and
                       item["directory"] == pple.destination(plan)), rows[-1] if rows else None)
        files = []
        if current:
            directory = current["directory"]
            served = json.loads((site / directory / "version.json").read_bytes())
            files = [(f"{directory}/{file['path']}", file["sha256"]) for file in served["files"]]
        files.append(("index.html", pple.digest((site / "index.html").read_bytes())))
        evidence = {"status": (site / STATUS).read_text(), "archives": rows, "files": files,
                    "directory": current["directory"] if current else "", "entry": current["entry"] if current else "",
                    "size": size, "plan": plan}
        (args.work / "receipt.json").write_bytes(json_bytes(evidence))
        pple.output(size=size, main=latest_main)
    else:
        verify(args.work / "receipt.json")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, BadZipFile, subprocess.SubprocessError) as failure:
        print("PPLE-02 · " + str(failure).replace("\n", " ").replace("\r", " "), file=sys.stderr)
        sys.exit(1)
