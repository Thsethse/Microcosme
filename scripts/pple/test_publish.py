import copy
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile, ZipInfo

import publish as p


SOURCE = "1" * 40
APPROVAL = {"version": "mp06-r02", "pr": 207, "sha": SOURCE, "entry": "preview/mp06-dev/index.html"}


def evidence():
    run = {"workflow_id": p.WORKFLOW_ID, "path": p.CI, "event": "pull_request",
           "status": "completed", "conclusion": "success", "head_sha": SOURCE, "id": 8472,
           "head_repository": {"full_name": p.REPO}, "head_branch": "codex/correction",
           "run_attempt": 2, "pull_requests": [{"number": 207, "head": {"sha": SOURCE}, "base": {"ref": "main"}}]}
    pr = {"head": {"sha": SOURCE, "ref": "codex/correction", "repo": {"full_name": p.REPO}},
          "base": {"repo": {"full_name": p.REPO}, "ref": "main"}, "number": 207, "state": "open"}
    jobs = [{"name": "tests", "conclusion": "success", "steps": [
        {"name": name, "conclusion": "success"} for name in
        ["Vérifier le SHA testé", "Run npm ci", "Run npm test", "Run npm run test:browser"]
    ]}]
    return run, jobs, pr


class Eligibility(unittest.TestCase):
    def test_t01_exact_approved_ci(self):
        run, jobs, pr = evidence()
        p.authorize(run, jobs, pr, APPROVAL)
        self.assertIn(SOURCE, p.destination(APPROVAL))

    def test_t02_failure_stale_sha_and_skipped_checks(self):
        run, jobs, pr = evidence()
        for bad in [{"conclusion": "failure"}, {"head_sha": "0" * 40}, {"event": "push"}, {"workflow_id": 1}]:
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                p.authorize({**run, **bad}, jobs, pr, APPROVAL)
        with self.assertRaisesRegex(ValueError, "SHA"):
            p.authorize(run, jobs, {**pr, "head": {**pr["head"], "sha": "2" * 40}}, APPROVAL)
        altered = copy.deepcopy(jobs)
        altered[0]["steps"][-1]["conclusion"] = "skipped"
        with self.assertRaisesRegex(ValueError, "étape technique"):
            p.authorize(run, altered, pr, APPROVAL)

    def test_t06_wrong_provenance(self):
        run, jobs, pr = evidence()
        for bad in [{"head_repository": {"full_name": "other/Microcosme"}}, {"pull_requests": []},
                    {"head_branch": "codex/another"}]:
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                p.authorize({**run, **bad}, jobs, pr, APPROVAL)
        with self.assertRaises(ValueError):
            p.approval({**APPROVAL, "legacy_run": 8472})
        for path in ["../index.html", "some/../index.html", "preview/.github/a.js", "preview/a\\b.js",
                     "a/b.yml", "/absolute/a.js"]:
            with self.subTest(path=path), self.assertRaises(ValueError):
                p.safe_path(path)

    def test_t07_automatic_correction_requires_new_approval(self):
        run, jobs, pr = evidence()
        responses = [run, pr, {"jobs": jobs}]
        with patch.object(p, "approvals", return_value=[APPROVAL]), patch.object(p, "api", side_effect=responses) as api:
            current = p.target(8472)
            self.assertEqual(current, {**APPROVAL, "run": 8472, "attempt": 2})
            api.assert_any_call("actions/runs/8472/attempts/2/jobs?per_page=100")
        with patch.object(p, "approvals", return_value=[{**APPROVAL, "sha": "8" * 40}]), patch.object(p, "api", return_value=run):
            self.assertIsNone(p.target(8472))
            with self.assertRaises(ValueError):
                p.target(8472, 207, "8" * 40)


class GitPublication(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        repo = self.root / "repo"
        repo.mkdir()
        original = patch.object(p, "ROOT", repo)
        original.start()
        self.addCleanup(original.stop)
        p.git("init", "--initial-branch=main")
        p.git("config", "user.name", "PPLE fixture")
        p.git("config", "user.email", "fixture@example.test")
        (repo / "preview/archives").mkdir(parents=True)
        (repo / "index.html").write_text("Production")
        (repo / "preview/archives/index.html").write_text("Archive")
        p.git("add", ".")
        p.git("commit", "-m", "Base")
        self.base = p.git("rev-parse", "HEAD").decode().strip()

    def bundle(self, label="Candidat", release=APPROVAL):
        files = {"index.html": b"Redirection", APPROVAL["entry"]: label.encode()}
        import json
        manifest = {"schema": "microcosme.pple.v1", "version": release["version"], "pr": release["pr"],
                    "sourceCommit": release["sha"], "sourceEntry": release["entry"],
                    "references": {}, "directory": p.destination(release),
                    "files": [{"path": name, "bytes": len(data), "sha256": p.digest(data)}
                              for name, data in sorted(files.items())]}
        files["version.json"] = json.dumps(manifest).encode()
        archive = self.root / "bundle.zip"
        with ZipFile(archive, "w") as bundle:
            for name, data in files.items():
                entry = ZipInfo(name)
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                bundle.writestr(entry, data)
        return archive

    def test_t03_additive_on_existing_tree(self):
        path = p.destination(APPROVAL)
        commit, publish = p.create_commit(self.bundle(), self.base, path)
        self.assertTrue(publish)
        self.assertEqual(p.git("show", f"{commit}:index.html"), b"Production")
        self.assertEqual(p.git("show", f"{commit}:preview/archives/index.html"), b"Archive")
        self.assertEqual(p.git("show", f"{commit}:{path}/{APPROVAL['entry']}"), b"Candidat")
        self.assertEqual(p.git("rev-parse", "HEAD").decode().strip(), self.base)

    def test_t04_retry_collision_and_compare_parent(self):
        path = p.destination(APPROVAL)
        package = self.bundle()
        commit, _ = p.create_commit(package, self.base, path)
        self.assertEqual(p.create_commit(package, commit, path), (commit, False))
        with self.assertRaisesRegex(ValueError, "Collision"):
            p.create_commit(self.bundle("Différent"), commit, path)
        remote = self.root / "bare"
        p.git("init", "--bare", "--initial-branch=main", str(remote))
        p.git("push", str(remote), f"{commit}:refs/heads/main")
        correction = {**APPROVAL, "version": "mp06-r03"}
        other, _ = p.create_commit(self.bundle(release=correction), self.base, p.destination(correction))
        with self.assertRaises(p.subprocess.CalledProcessError):
            p.git("push", str(remote), f"{other}:refs/heads/main", stderr=p.subprocess.PIPE)

    def test_t05_tripwire_for_altered_and_unsafe_archives(self):
        bundle = self.bundle()
        _, files = p.validated_bundle(bundle)
        self.assertEqual(len(files), 3)
        tampered = self.root / "tampered.zip"
        with ZipFile(bundle) as original, ZipFile(tampered, "w") as archive:
            for info in original.infolist():
                archive.writestr(info, b"Corrompu" if info.filename == APPROVAL["entry"] else original.read(info))
        with self.assertRaisesRegex(ValueError, "Contenu différent"):
            p.validated_bundle(tampered)
        with ZipFile(bundle, "a") as archive:
            archive.writestr("../index.html", b"hors paquet")
        with self.assertRaises(ValueError):
            p.validated_bundle(bundle)


if __name__ == "__main__":
    unittest.main()
