"""Immutable-source and append-only audit integration regression proofs."""
import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
BASE = Path('org/merge/recipe-discovery-main-2026-11-28')
LOOP_ARCHIVE = Path('org/loop/archive/recipe-discovery-diversity-before-t-rex-challenge')


class DiscoveryMainPreservationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location('discovery_merge', ROOT / BASE / 'reconcile.py')
        cls.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.module)

    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        for path in ['org', 'gates', 'workflow-graph.yaml']:
            source = ROOT / path
            if source.is_dir():
                shutil.copytree(source, self.root / path)
            else:
                shutil.copy2(source, self.root / path)

    def verify(self):
        # The historical verifier pins its completed loop. Validate its preserved
        # snapshot, reconstruct only this temporary fixture, and restore the new
        # active loop even when a historical mutation is rejected.
        archive = self.root / LOOP_ARCHIVE
        original = self.root / BASE / 'operational-feature/org/loop'
        expected = {path.name for path in original.iterdir() if path.is_file()}
        if not archive.is_dir() or archive.is_symlink():
            raise ValueError('missing historical loop archive')
        if {path.name for path in archive.iterdir()} != expected:
            raise ValueError('historical loop archive file set changed')
        for name in expected:
            path = archive / name
            if path.is_symlink() or not path.is_file() or path.read_bytes() != (original / name).read_bytes():
                raise ValueError('historical loop archive bytes changed')
        active = self.root / 'org/loop'
        saved = {name: (active / name).read_bytes() for name in expected}
        try:
            for name in expected:
                shutil.copyfile(archive / name, active / name)
            self.module.verify(self.root, check_git=False)
        finally:
            for name, content in saved.items():
                (active / name).write_bytes(content)

    def mutate_json(self, name, transform):
        path = self.root / BASE / name
        value = json.loads(path.read_text())
        transform(value)
        path.write_text(json.dumps(value))

    def test_original_archives_and_live_proofs(self):
        self.verify()

    def test_missing_loop_archive_rejected(self):
        shutil.rmtree(self.root / LOOP_ARCHIVE)
        with self.assertRaises(ValueError):
            self.verify()

    def test_missing_archived_loop_file_rejected(self):
        (self.root / LOOP_ARCHIVE / 'state.yaml').unlink()
        with self.assertRaises(ValueError):
            self.verify()

    def test_extra_archived_loop_file_rejected(self):
        (self.root / LOOP_ARCHIVE / 'unexpected').write_text('extra')
        with self.assertRaises(ValueError):
            self.verify()

    def test_tampered_archived_loop_rejected(self):
        path = self.root / LOOP_ARCHIVE / 'history.jsonl'
        path.write_bytes(path.read_bytes() + b'changed')
        with self.assertRaises(ValueError):
            self.verify()

    def test_later_live_loop_keeps_history_and_live_bytes(self):
        path = self.root / 'org/loop/state.yaml'
        path.write_text('new live loop must stay untouched\n')
        self.verify()
        self.assertEqual(path.read_text(), 'new live loop must stay untouched\n')

    def test_main_prefix_tamper_rejected(self):
        path = self.root / 'gates/ledger.jsonl'
        path.write_bytes(path.read_bytes().replace(b'product-manager', b'changed-manager', 1))
        with self.assertRaises(ValueError):
            self.verify()

    def test_memory_prefix_tamper_rejected(self):
        path = self.root / 'org/memory/events.jsonl'
        path.write_bytes(path.read_bytes().replace(b'product-manager', b'changed-manager', 1))
        with self.assertRaises(ValueError):
            self.verify()

    def test_missing_import_rejected(self):
        self.mutate_json('ledger-imports.json', lambda rows: rows.pop())
        with self.assertRaises(ValueError):
            self.verify()

    def test_duplicate_import_rejected(self):
        self.mutate_json('memory-imports.json', lambda rows: rows.append(rows[-1]))
        with self.assertRaises(ValueError):
            self.verify()

    def test_wrong_origin_rejected(self):
        self.mutate_json('ledger-imports.json', lambda rows: rows[-1].update(original_hash='0' * 64))
        with self.assertRaises(ValueError):
            self.verify()

    def test_wrong_alias_rejected(self):
        self.mutate_json('message-map.json', lambda rows: rows[-1].update(canonical_id='orchestrator-0001'))
        with self.assertRaises(ValueError):
            self.verify()

    def test_archive_tamper_rejected(self):
        path = self.root / BASE / 'feature/gates/ledger.jsonl'
        path.write_bytes(path.read_bytes() + b'\n')
        with self.assertRaises(ValueError):
            self.verify()

    def test_main_message_overwrite_rejected(self):
        manifest = json.loads((self.root / BASE / 'manifest.json').read_text())
        entry = next(x for x in manifest['files'] if x['side'] == 'main' and x['path'].startswith('org/messages/') and x['path'].endswith('.md'))
        path = self.root / entry['path']
        path.write_bytes(path.read_bytes() + b'changed')
        with self.assertRaises(ValueError):
            self.verify()

    def test_dangling_alias_reply_rejected(self):
        rows = json.loads((self.root / BASE / 'message-map.json').read_text())
        row = next(x for x in rows if x['canonical_id'] != x['original_id'])
        path = self.root / 'org/messages' / (row['canonical_id'] + '.md')
        text = path.read_text()
        import re
        text = re.sub(r'^in_reply_to:.*$', 'in_reply_to: missing-9999', text, flags=re.M)
        path.write_text(text)
        with self.assertRaises(ValueError):
            self.verify()

    def test_wrong_review_alias_rejected(self):
        self.mutate_json('review-map.json', lambda rows: rows[-1].update(canonical_id=rows[0]['canonical_id']))
        with self.assertRaises(ValueError):
            self.verify()

    def test_missing_reference_remap_rejected(self):
        self.mutate_json('reference-remaps.json', lambda rows: rows.pop())
        with self.assertRaises(ValueError):
            self.verify()

    def test_valid_later_append_preserved(self):
        ledger = self.root / 'gates/ledger.jsonl'
        rows = [json.loads(x) for x in ledger.read_text().splitlines()]
        row = dict(rows[-1], id='later-legitimate-review', prev_hash=rows[-1]['hash'])
        row['hash'] = self.module.record_hash(row)
        with ledger.open('a') as stream:
            stream.write(json.dumps(row, sort_keys=True) + '\n')
        memory = self.root / 'org/memory/events.jsonl'
        rows = [json.loads(x) for x in memory.read_text().splitlines()]
        row = dict(rows[-1], id='mem-99999', text='Legitimate later integration review')
        with memory.open('a') as stream:
            stream.write(json.dumps(row, sort_keys=True) + '\n')
        self.verify()


if __name__ == '__main__':
    unittest.main()
