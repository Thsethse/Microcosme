import io
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import publish as pple
import publish_v2 as v2
from publish_v2 import build as build_bundle


SHA = "1" * 40
BASE = "2" * 40
TRUST = "3" * 40
ENTRY = "preview/demo/index.html"
DECL = {"version": "demo", "entry": ENTRY, "storage": v2.STORAGE}
RELEASE = {"pr": 42, "sha": SHA, "version": "demo", "entry": ENTRY, "run": 71, "attempt": 1}
SOURCE = {ENTRY: b'<!doctype html><script src="play.js"></script>', "preview/demo/play.js": b"void 0;",
          "preview/demo/help.html": b"<h1>Notice</h1>"}


def stub_build(release, path):
    with patch.object(pple, "collect_files", return_value=(SOURCE.copy(), {ENTRY: ["preview/demo/play.js"]})):
        return build_bundle(release, path)


class Admission(unittest.TestCase):
    def setUp(self):
        self.run = {
            "id": 71, "run_attempt": 1, "workflow_id": pple.WORKFLOW_ID, "path": pple.CI, "event": "pull_request",
            "status": "completed", "conclusion": "success", "head_sha": SHA, "head_branch": "candidate",
            "head_repository": {"full_name": pple.REPO},
            "pull_requests": [{"number": 42, "head": {"sha": SHA}, "base": {"ref": "main", "sha": BASE}}],
            "referenced_workflows": [],
        }
        self.pr = {"number": 42, "state": "open", "head": {"sha": SHA, "ref": "candidate", "repo": {"full_name": pple.REPO}},
                   "base": {"ref": "main", "repo": {"full_name": pple.REPO}}}
        names = ["Run npm ci", "Run npm test", "Run npm run test:browser", "Vérifier le SHA testé", "Tester PPLE"]
        self.job = {"name": "tests", "workflow_name": "Non-régression", "head_sha": SHA,
                    "conclusion": "success", "steps": [{"name": name, "conclusion": "success"} for name in names]}
        self.ci = {}
        self.declaration = DECL

    def admit(self, requested=None):
        def read(sha, path, **_):
            if path == pple.CI:
                return self.ci.get(sha, b"CI de confiance")
            if path == v2.DECLARATION:
                return json.dumps(self.declaration).encode() if self.declaration else None
            return SOURCE[ENTRY]

        with patch.object(v2, "fetch"), patch.object(v2, "regular_blob", side_effect=read), patch.object(
            v2, "api", side_effect=lambda route: self.pr if route.startswith("pulls/") else {"jobs": [self.job]}
        ):
            return v2.admission(self.run, TRUST, requested=requested)

    def test_exact_internal_ci(self):
        self.assertEqual(self.admit(), {"mode": "preview", **RELEASE})
        self.run.update(event="push", head_branch="main")
        self.assertEqual(self.admit(), {"mode": "rebuild"})

    def test_rejects_fork_failed_ci_and_missing_step(self):
        self.run["head_repository"]["full_name"] = "fork/Microcosme"
        self.assertEqual(self.admit(), {"mode": "skip"})
        self.run["head_repository"]["full_name"] = pple.REPO
        self.run["conclusion"] = "failure"
        self.assertEqual(self.admit(), {"mode": "skip"})
        self.run["conclusion"] = "success"
        self.job["steps"].pop()
        with self.assertRaisesRegex(ValueError, "étape"):
            self.admit()

    def test_rejects_stale_sha_ambiguous_pr_workflow_changes_and_bad_entry(self):
        self.pr["head"]["sha"] = BASE
        with self.assertRaisesRegex(ValueError, "SHA"):
            self.admit()
        self.pr["head"]["sha"] = SHA
        self.run["pull_requests"].append(self.run["pull_requests"][0])
        with self.assertRaisesRegex(ValueError, "une seule PR"):
            self.admit()
        self.run["pull_requests"].pop()
        for revision in (SHA, BASE):
            with self.subTest(revision=revision):
                self.ci = {revision: b"alteration"}
                with self.assertRaisesRegex(ValueError, "Définition"):
                    self.admit()
        self.ci.clear()
        with patch.dict(DECL, entry="preview/../index.html"):
            with self.assertRaisesRegex(ValueError, "entry"):
                self.admit()

    def test_resumes_only_the_exact_mp06_pr_sha_and_run(self):
        self.run["id"] = v2.LEGACY["run"]
        self.run["head_sha"] = self.pr["head"]["sha"] = self.job["head_sha"] = v2.LEGACY["sha"]
        self.pr["number"] = self.run["pull_requests"][0]["number"] = v2.LEGACY["pr"]
        self.run["pull_requests"][0]["head"]["sha"] = v2.LEGACY["sha"]
        self.declaration = None
        self.assertEqual(self.admit(), {"mode": "skip"})
        request = (self.pr["number"], self.run["head_sha"])
        self.assertEqual(self.admit(request), {"mode": "preview", **v2.LEGACY, "attempt": 1})
        self.run["id"] += 1
        with self.assertRaisesRegex(ValueError, "Déclaration"):
            self.admit(request)


class Packages(unittest.TestCase):
    def test_legacy_replacement_is_scoped_reproducible_and_sealed(self):
        release = {"mode": "preview", **v2.LEGACY, "attempt": 1}
        source = {
            v2.LEGACY["entry"]: b"<h1>MP06</h1>",
            "preview/mp06-dev/play.mjs": b'const database = "MP06";',
        }
        spec = {}
        for file, (_, copy, key, reason) in v2.EMBEDDED_FILES.items():
            raw = f'const storage = "{key}";\n'.encode()
            source[file] = raw
            spec[file] = (pple.digest(raw), copy, key, reason)
        with tempfile.TemporaryDirectory() as work, patch.object(v2, "EMBEDDED_FILES", spec), patch.object(
            v2, "EMBEDDED_SOURCE_INVENTORY", v2.embedded_inventory(source)
        ), patch.object(pple, "collect_files", side_effect=lambda *args: (source.copy(), {})):
            a, b = Path(work) / "a.zip", Path(work) / "b.zip"
            v2.build(release, a)
            v2.build(release, b)
            self.assertEqual(a.read_bytes(), b.read_bytes())
            manifest, files = v2.bundle(a)
            external = json.loads(v2.archive_manifest(a, manifest, files["version.json"]))
            self.assertEqual(external.pop("packageSha256"), pple.digest(a.read_bytes()))
            self.assertEqual(external, manifest)
            self.assertEqual({row["path"] for row in manifest["transformations"]}, spec.keys())
            self.assertEqual(files[v2.LEGACY["entry"]], source[v2.LEGACY["entry"]])
            self.assertNotIn("pple-storage.js", files)
            tag = v2.release_tag(release["pr"], release["sha"])
            item = {"id": 2, "draft": False, "prerelease": True, "target_commitish": release["sha"]}
            zip_payload = a.read_bytes()
            archived_manifest = v2.archive_manifest(a, manifest, files["version.json"])
            assets = {"bundle.zip": zip_payload, "version.json": archived_manifest}
            with patch.object(v2, "check_tag"), patch.object(v2, "assets", return_value=assets), patch.object(
                v2, "read_asset", side_effect=lambda content, _: content
            ), patch.object(v2, "upload_asset") as upload, patch.object(v2, "api") as api:
                v2.archive({**release, "attempt": 2}, b, {tag: item})
                self.assertEqual(b.read_bytes(), zip_payload)
                assets["version.json"] = v2.json_bytes({**external, "packageSha256": "0" * 64})
                with self.assertRaisesRegex(ValueError, "Archive différente"):
                    v2.archive(release, b, {tag: item})
                upload.assert_not_called()
                api.assert_not_called()

            with self.assertRaisesRegex(ValueError, "Identité"):
                v2.build({**release, "run": 71}, b)
            # Une modification avec manifeste recalculé reste hors contrat.
            source["preview/mp06-dev/play.mjs"] += b"!"
            with self.assertRaisesRegex(ValueError, "hors autorisation"):
                v2.build(release, b)

    def test_collector_reads_real_git_blobs(self):
        collector = pple.collector()
        with tempfile.TemporaryDirectory() as work:
            root = Path(work)
            repo = root / "repo"
            repo.mkdir()
            subprocess.run(["git", "init", "-q", str(repo)], check=True)
            for name, data in SOURCE.items():
                dest = repo / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
            collector.ROOT = repo
            with patch.object(pple, "ROOT", repo), patch.object(pple, "collector", return_value=collector):
                pple.git("add", ".")
                pple.git("-c", "user.name=PPLE", "-c", "user.email=pple@example.invalid", "commit", "-qm", "fixture")
                revision = pple.git("rev-parse", "HEAD").decode().strip()
                (repo / "preview/demo/play.js").write_text("contenu hors Git")
                archive = root / "source.zip"
                v2.build({**RELEASE, "sha": revision}, archive)
                manifest, files = v2.bundle(archive)
                self.assertEqual(manifest["sourceCommit"], revision)
                self.assertEqual(files["preview/demo/play.js"], SOURCE["preview/demo/play.js"])

    def test_metadata_fingerprints_and_namespace_before_application(self):
        with tempfile.TemporaryDirectory() as work:
            path = Path(work) / "bundle.zip"
            stub_build(RELEASE, path)
            manifest, files = v2.bundle(path)
            self.assertEqual(manifest["ci"], {"run": 71, "attempt": 1})
            self.assertEqual(manifest["sourceCommit"], SHA)
            self.assertIn(b"../../pple-storage.js", files[ENTRY])
            self.assertLess(files[ENTRY].index(b"pple-storage.js"), files[ENTRY].index(b"play.js"))
            self.assertIn(b"pple-storage.js", files["preview/demo/help.html"])
            self.assertEqual(files["preview/demo/play.js"], SOURCE["preview/demo/play.js"])
            altered = files.copy()
            altered[ENTRY] += b"!"
            with patch.object(pple, "read_bundle", return_value=altered):
                with self.assertRaisesRegex(ValueError, "altérée"):
                    v2.bundle(path)

    def test_archive_retries_after_partial_transfer_and_reuses_original_ci(self):
        state = {}
        released = {}
        remote = {"id": 1, "target_commitish": SHA, "prerelease": True, "draft": True}
        def api(path, *args, **kwargs):
            if path == "releases":
                return remote
            self.assertEqual(path, "releases/1")
            remote["draft"] = False
            return remote

        transfers = []
        def upload(item, name, path):
            transfers.append(name)
            if name == "bundle.zip" and len(transfers) == 2:
                raise OSError("transfert interrompu")
            state[name] = path.read_bytes()

        with tempfile.TemporaryDirectory() as work, patch.object(v2, "check_tag"), patch.object(
            v2, "api", side_effect=api
        ), patch.object(v2, "assets", side_effect=lambda _: dict(state)), patch.object(
            v2, "read_asset", side_effect=lambda value, _: value
        ), patch.object(v2, "upload_asset", side_effect=upload), patch.object(v2, "build", side_effect=stub_build):
            output = Path(work) / "candidate.zip"
            with self.assertRaisesRegex(OSError, "interrompu"):
                v2.archive(RELEASE, output, released)
            tag = v2.release_tag(42, SHA)
            retry = {**RELEASE, "attempt": 2}
            v2.archive(retry, output, {tag: remote})
            self.assertEqual(v2.bundle(output)[0]["ci"]["attempt"], 1)
            v2.archive(RELEASE, output, {tag: remote})
            self.assertEqual(transfers, ["version.json", "bundle.zip", "bundle.zip"])
            state["version.json"] = json.dumps({**json.loads(state["version.json"]), "version": "autre"}).encode()
            with self.assertRaisesRegex(ValueError, "différente"):
                v2.archive(RELEASE, output, {tag: remote})


class Site(unittest.TestCase):
    def test_two_archives_and_rebuild_from_updated_main(self):
        with tempfile.TemporaryDirectory() as work:
            work = Path(work)
            repo = work / "repo"
            repo.mkdir()
            subprocess.run(["git", "init", "-q", str(repo)], check=True)
            def commit(label):
                (repo / "index.html").write_text(label)
                pple.git("add", ".")
                pple.git("-c", "user.name=PPLE", "-c", "user.email=pple@example.invalid", "commit", "-qm", label)
                return pple.git("rev-parse", "HEAD").decode().strip()

            old = repo / "preview" / "historique"
            old.mkdir(parents=True)
            (old / "index.html").write_text("archive initiale")
            a, b = work / "a.zip", work / "b.zip"
            stub_build(RELEASE, a)
            stub_build({**RELEASE, "sha": BASE, "pr": 43}, b)
            with patch.object(pple, "ROOT", repo):
                main = commit("main avant")
                first = work / "site"
                size, manifests = v2.assemble(main, first, [a, b])
                self.assertEqual(len(manifests), 2)
                self.assertEqual(size, sum(item.stat().st_size for item in first.rglob("*") if item.is_file()))
                rebuilt = work / "rebuilt"
                v2.assemble(commit("main après"), rebuilt, [a, b])
                self.assertEqual((rebuilt / "index.html").read_text(), "main après")
                self.assertEqual((rebuilt / "preview/historique/index.html").read_text(), "archive initiale")
                v2.protect_history(main, pple.git("rev-parse", "HEAD").decode().strip())
                for item in manifests:
                    path = item["directory"] + "/version.json"
                    self.assertEqual((rebuilt / path).read_bytes(), (first / path).read_bytes())
                with self.assertRaisesRegex(ValueError, "Collision"):
                    v2.assemble(main, work / "collision", [a, a])

    def test_unverified_public_deployment_never_emits_link_fields(self):
        with tempfile.TemporaryDirectory() as work:
            path = Path(work) / "receipt.json"
            evidence = {"status": "publié", "archives": [], "files": [("index.html", pple.digest(b"attendu"))],
                        "directory": "preview/pple/demo", "entry": ENTRY}
            path.write_bytes(v2.json_bytes(evidence))
            response = io.BytesIO(b"autre")
            response.status = 200
            response.url = pple.PAGES + "index.html"
            with patch.object(pple, "fetch_verified"), patch.object(v2, "urlopen", return_value=response), patch.object(pple, "output") as output:
                with self.assertRaisesRegex(ValueError, "Empreinte publique différente"):
                    v2.verify(path)
                output.assert_not_called()

    def test_case_collisions_and_thresholds_and_migration_guard(self):
        with tempfile.TemporaryDirectory() as work:
            used = {}
            v2.add_file(Path(work), used, "Test/index.html", b"avant")
            with self.assertRaisesRegex(ValueError, "Collision"):
                v2.add_file(Path(work), used, "test/other.html", b"apres")
        v2.limits(499 * v2.MO)
        with patch("sys.stderr"):
            v2.limits(500 * v2.MO)
        for size in (700, 800):
            with self.assertRaisesRegex(ValueError, str(size)):
                v2.limits(size * v2.MO)
        for mode, old in (("legacy", "disabled_manually"), ("workflow", "active")):
            with patch.object(v2, "api", side_effect=[{"build_type": mode, "html_url": pple.PAGES}, {"state": old}]):
                with self.assertRaisesRegex(ValueError, "Basculement"):
                    v2.gate()
