"""Immutable-source and append-only audit integration regression proofs."""
import importlib.util
import hashlib
import json
import os
import subprocess
import shutil
from pathlib import Path
import tempfile
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
BASE = Path('audit/integration')
LOOP_ARCHIVE = Path('audit/completed-loop')
ORIGINS = {'initial-main': 'source-initial', 'main': 'source-main',
           'feature': 'source-feature', 'operational-feature': 'source-operational'}
ANCESTOR = 'source-ancestor'


def build_fixture(root):
    """Create independent synthetic source records and their expected integration."""
    def write(path, data):
        target = root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data if isinstance(data, bytes) else data.encode())

    def encoded(value):
        return json.dumps(value, sort_keys=True).encode()

    def digest(data):
        return hashlib.sha256(data).hexdigest()

    def ledger_record(record_id, previous, text):
        row = dict(id=record_id, actor='product-manager', text=text, prev_hash=previous)
        row['hash'] = digest(json.dumps(row, sort_keys=True, separators=(',', ':')).encode())
        return row

    def stream(items):
        return b''.join(encoded(row) + b'\n' for row in items)

    shared_ledger = ledger_record('approval-0001', None, 'Shared scope')
    main_ledger = ledger_record('approval-0002', shared_ledger['hash'], 'Main scope')
    feature_ledger = ledger_record('approval-0002', shared_ledger['hash'], 'Feature scope')
    shared_memory = dict(id='mem-0001', actor='product-manager', text='Shared decision')
    main_memory = dict(id='mem-0002', actor='architect', text='Main decision')
    feature_memory = dict(id='mem-0002', actor='architect', text='Feature decision')

    shared_review = '  - { id: shared-review, writer: architect, verdict: approved }'
    main_review = '  - { id: design-review, writer: architect, verdict: approved }'
    feature_review = '  - { id: design-review, writer: architect, verdict: changes }'
    imported_review = '  - { id: import-feature-design-review, writer: architect, verdict: changes }'
    status_header = 'version: 1\nagents: {}\nreview_queue:\n'
    main_status = status_header + shared_review + '\n' + main_review + '\n'
    feature_status = status_header + shared_review + '\n' + feature_review + '\n'
    aliases = {'orchestrator-0001': 'orchestrator-0003', 'reviewer-0001': 'reviewer-0003'}
    main_messages = {
        'org/messages/orchestrator-0001.md': 'id: orchestrator-0001\nin_reply_to: null\n---\nMain decision\n',
        'org/messages/reviewer-0001.md': 'id: reviewer-0001\nin_reply_to: orchestrator-0001\n---\nMain review\n',
    }
    feature_messages = {
        'org/messages/orchestrator-0001.md': 'id: orchestrator-0001\nin_reply_to: reviewer-0001\n---\nFeature question\n',
        'org/messages/reviewer-0001.md': 'id: reviewer-0001\nin_reply_to: orchestrator-0001\n---\nFeature answer\n',
    }
    loop_files = {
        'org/loop/state.yaml': 'version: 1\nstatus: solved\nphase: done\nturn: 6\n',
        'org/loop/history.jsonl': '{"role":"reviewer","result":"verified","turn":6}\n',
    }
    feature_docs = {
        'intent/example-feature/spec.md': '# Example feature\nDecision orchestrator-0001; review reviewer-0001.\n',
        'org/reviews/example-feature.md': '# Feature review\nSee reviewer-0001 and orchestrator-0001.\n',
    }
    sources = {
        'initial-main': {'gates/ledger.jsonl': stream([shared_ledger])},
        'main': {'gates/ledger.jsonl': stream([shared_ledger, main_ledger]),
                 'org/memory/events.jsonl': stream([shared_memory, main_memory]),
                 'org/status.yaml': main_status, **main_messages},
        'feature': {'gates/ledger.jsonl': stream([shared_ledger, feature_ledger])},
        'operational-feature': {'gates/ledger.jsonl': stream([shared_ledger, feature_ledger]),
                                'org/memory/events.jsonl': stream([shared_memory, feature_memory]),
                                'org/status.yaml': feature_status, **feature_messages,
                                **loop_files, **feature_docs},
    }
    entries = []
    for side, files in sources.items():
        for path, value in files.items():
            data = value if isinstance(value, bytes) else value.encode()
            write(BASE / side / path, data)
            entries.append(dict(side=side, source=ORIGINS[side], path=path,
                                size=len(data), sha256=digest(data)))
    manifest = dict(sources=ORIGINS, ancestor=ANCESTOR, files=entries,
                    reserved_message_ids=['orchestrator-0001', 'orchestrator-0002',
                                          'reviewer-0001', 'reviewer-0002'],
                    feature_owned_paths=list(feature_docs))
    write(BASE / 'manifest.json', encoded(manifest))
    older = b'\x00Earlier immutable binary record\xff\n'
    write('audit/older/record.bin', older)
    write(BASE / 'old-archives.json', encoded({'audit/older/record.bin': digest(older)}))

    # Construct the expected canonical streams independently of the verifier.
    for kind, path, originals, main_rows, imported_id in [
        ('ledger', 'gates/ledger.jsonl', [shared_ledger, feature_ledger],
         [shared_ledger, main_ledger], 'import-feature-approval-0002'),
        ('memory', 'org/memory/events.jsonl', [shared_memory, feature_memory],
         [shared_memory, main_memory], 'mem-0003'),
    ]:
        mappings = []
        for index, original in enumerate(originals):
            origin = dict(source=ORIGINS['operational-feature'], original_id=original['id'],
                          original_hash=original.get('hash', digest(encoded(original))),
                          original_content_hash=digest(encoded(original)),
                          archive=str(BASE / 'operational-feature' / path))
            mappings.append(dict(origin, canonical_id=original['id'] if index == 0 else imported_id,
                                 status='shared' if index == 0 else 'imported'))
        imported = dict(originals[1], id=imported_id,
                        origin={key: value for key, value in mappings[1].items()
                                if key not in ['canonical_id', 'status']})
        if kind == 'ledger':
            imported['prev_hash'] = main_ledger['hash']
            imported['hash'] = digest(json.dumps({key: value for key, value in imported.items()
                                                if key != 'hash'}, sort_keys=True,
                                               separators=(',', ':')).encode())
        write(path, stream(main_rows) + stream([imported]))
        write(BASE / (kind + '-imports.json'), encoded(mappings))

    for path, text in main_messages.items():
        write(path, text)
    remaps, message_map = [], []
    for path, text in feature_messages.items():
        old_id = Path(path).stem
        new_id = aliases[old_id]
        after = text.replace('orchestrator-0001', 'orchestrator-0003').replace('reviewer-0001', 'reviewer-0003')
        destination = 'org/messages/' + new_id + '.md'
        write(destination, after)
        message_map.append(dict(original_id=old_id, canonical_id=new_id,
                                original_sha256=digest(text.encode())))
        remaps.append(dict(path=destination, archive=str(BASE / 'operational-feature' / path),
                           before_sha256=digest(text.encode()), after_sha256=digest(after.encode())))
    for path, text in feature_docs.items():
        after = text.replace('orchestrator-0001', 'orchestrator-0003').replace('reviewer-0001', 'reviewer-0003')
        write(path, after)
        remaps.append(dict(path=path, archive=str(BASE / 'operational-feature' / path),
                           before_sha256=digest(text.encode()), after_sha256=digest(after.encode())))
    write(BASE / 'message-map.json', encoded(message_map))
    write(BASE / 'reference-remaps.json', encoded(remaps))
    write(BASE / 'review-map.json', encoded([
        dict(original_id='shared-review', canonical_id='shared-review'),
        dict(original_id='design-review', canonical_id='import-feature-design-review'),
    ]))
    write('org/status.yaml', status_header + shared_review + '\n' + main_review + '\n' + imported_review + '\n')
    for path, text in loop_files.items():
        write(path, text)
        write(LOOP_ARCHIVE / Path(path).name, text)

class DiscoveryMainPreservationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location('discovery_merge', Path(__file__).with_name('audit_merge_proof.py'))
        cls.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.module)

    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        build_fixture(self.root)

    def verify_completed_loop(self):
        self.module.verify(self.root, base_path=BASE, origins=ORIGINS, ancestor=ANCESTOR,
                           import_prefix='import-feature-',
                           feature_prefixes=('intent/example-feature', 'org/reviews/'),
                           check_git=False)

    def verify(self):
        # Validate the immutable completed-loop copy before changing this fixture's
        # active loop, then restore every active byte even if another proof fails.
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
            self.verify_completed_loop()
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

    def test_fixed_origins_cannot_be_replaced_by_manifest_values(self):
        self.mutate_json('manifest.json', lambda manifest: manifest['sources'].update(main='other-source'))
        with self.assertRaisesRegex(ValueError, 'fixed origins changed'):
            self.verify()

    def test_older_immutable_binary_archive_tamper_rejected(self):
        path = self.root / 'audit/older/record.bin'
        path.write_bytes(path.read_bytes() + b'changed')
        with self.assertRaisesRegex(ValueError, 'older immutable archive changed'):
            self.verify()

    def test_live_review_semantics_cannot_be_changed(self):
        path = self.root / 'org/status.yaml'
        original = path.read_text()
        changed = original.replace('verdict: changes', 'verdict: approved')
        self.assertNotEqual(original, changed)
        path.write_text(changed)
        with self.assertRaisesRegex(ValueError, 'lost or changed original review semantics'):
            self.verify()

    def test_completed_feature_loop_cannot_be_rewritten(self):
        path = self.root / 'org/loop/state.yaml'
        original = path.read_text()
        changed = original.replace('status: solved', 'status: pending')
        self.assertNotEqual(original, changed)
        path.write_text(changed)
        with self.assertRaisesRegex(ValueError, 'completed feature loop changed'):
            self.verify_completed_loop()

    def test_reserved_message_alias_cannot_be_overwritten(self):
        self.mutate_json('message-map.json', lambda rows: rows[0].update(canonical_id='orchestrator-0002'))
        with self.assertRaisesRegex(ValueError, 'reserved operational id overwritten'):
            self.verify()

    def test_later_append_still_requires_unique_canonical_ids(self):
        path = self.root / 'gates/ledger.jsonl'
        original = [json.loads(line) for line in path.read_text().splitlines()]
        duplicate = dict(original[-1], prev_hash=original[-1]['hash'])
        duplicate['hash'] = self.module.record_hash(duplicate)
        with path.open('a') as stream:
            stream.write(json.dumps(duplicate, sort_keys=True) + '\n')
        with self.assertRaisesRegex(ValueError, 'duplicate canonical id'):
            self.verify()

    def test_later_append_still_requires_valid_hash_chain(self):
        path = self.root / 'gates/ledger.jsonl'
        original = [json.loads(line) for line in path.read_text().splitlines()]
        broken = dict(original[-1], id='later-invalid-review', prev_hash=None)
        broken['hash'] = self.module.record_hash(broken)
        with path.open('a') as stream:
            stream.write(json.dumps(broken, sort_keys=True) + '\n')
        with self.assertRaisesRegex(ValueError, 'invalid ledger chain'):
            self.verify()

    def git_sources(self):
        """Give each synthetic source an immutable real commit in a local temp Git DB."""
        environment = dict(os.environ, GIT_INDEX_FILE=str(self.root / 'fixture-index'),
                           GIT_AUTHOR_NAME='Workflow Fixture', GIT_AUTHOR_EMAIL='workflow@example.test',
                           GIT_COMMITTER_NAME='Workflow Fixture', GIT_COMMITTER_EMAIL='workflow@example.test',
                           GIT_AUTHOR_DATE='2000-01-01T00:00:00Z', GIT_COMMITTER_DATE='2000-01-01T00:00:00Z')

        def git(*args, data=None):
            return subprocess.check_output(['git', '-C', str(self.root), *args], input=data,
                                           env=environment, stderr=subprocess.PIPE).decode().strip()

        git('init', '--quiet')
        empty_tree = git('mktree', data=b'')
        ancestor = git('commit-tree', empty_tree, data=b'Synthetic ancestor\n')
        origins = {}
        for side in ORIGINS:
            git('read-tree', '--empty')
            directory = self.root / BASE / side
            for path in sorted(directory.rglob('*')):
                if path.is_file():
                    name = str(path.relative_to(directory))
                    blob = git('hash-object', '-w', '--stdin', data=path.read_bytes())
                    git('update-index', '--add', '--cacheinfo', f'100644,{blob},{name}')
            tree = git('write-tree')
            parent = origins['initial-main'] if side == 'main' else origins['feature'] if side == 'operational-feature' else ancestor
            origins[side] = git('commit-tree', tree, '-p', parent, data=(side + '\n').encode())
        with mock.patch.dict(globals(), ORIGINS=origins, ANCESTOR=ancestor):
            build_fixture(self.root)
        return origins, ancestor

    def verify_git(self, origins, ancestor):
        self.module.verify(self.root, base_path=BASE, origins=origins, ancestor=ancestor,
                           import_prefix='import-feature-',
                           feature_prefixes=('intent/example-feature', 'org/reviews/'),
                           check_git=True)

    def test_complete_git_archive_inventory_is_required(self):
        origins, ancestor = self.git_sources()
        self.verify_git(origins, ancestor)
        self.mutate_json('manifest.json', lambda manifest: manifest['files'].remove(next(
            row for row in manifest['files']
            if row['side'] == 'main' and row['path'] == 'org/messages/reviewer-0001.md')))
        with self.assertRaisesRegex(ValueError, 'incomplete source archive inventory'):
            self.verify_git(origins, ancestor)

    def test_archive_hash_rewrite_cannot_disguise_changed_git_source(self):
        origins, ancestor = self.git_sources()
        self.verify_git(origins, ancestor)
        name = 'org/messages/reviewer-0001.md'
        path = self.root / BASE / 'main' / name
        changed = path.read_bytes() + b'changed'
        path.write_bytes(changed)
        def disguise(manifest):
            row = next(row for row in manifest['files'] if row['side'] == 'main' and row['path'] == name)
            row.update(size=len(changed), sha256=hashlib.sha256(changed).hexdigest())
        self.mutate_json('manifest.json', disguise)
        with self.assertRaisesRegex(ValueError, 'archive differs from Git source'):
            self.verify_git(origins, ancestor)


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


    def test_live_loop_restored_when_another_proof_fails(self):
        active = self.root / 'org/loop'
        saved = {'state.yaml': b'current state must survive\n',
                 'history.jsonl': b'current history must survive\n'}
        for name, content in saved.items():
            (active / name).write_bytes(content)
        ledger = self.root / 'gates/ledger.jsonl'
        original = ledger.read_bytes()
        changed = original.replace(b'product-manager', b'changed-manager', 1)
        self.assertNotEqual(original, changed)
        ledger.write_bytes(changed)
        with self.assertRaisesRegex(ValueError, 'main exact prefix or historical imports changed'):
            self.verify()
        for name, content in saved.items():
            self.assertEqual((active / name).read_bytes(), content)

    def test_symlinked_loop_archive_rejected(self):
        archive = self.root / LOOP_ARCHIVE
        target = self.root / 'completed-loop-target'
        archive.rename(target)
        archive.symlink_to(target, target_is_directory=True)
        with self.assertRaisesRegex(ValueError, 'missing historical loop archive'):
            self.verify()

    def test_symlinked_archived_loop_file_rejected(self):
        path = self.root / LOOP_ARCHIVE / 'state.yaml'
        path.unlink()
        path.symlink_to(self.root / BASE / 'operational-feature/org/loop/state.yaml')
        with self.assertRaisesRegex(ValueError, 'historical loop archive bytes changed'):
            self.verify()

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


class PortableAuditFixtureTests(unittest.TestCase):
    def test_fixture_requires_no_live_repository_audit_records(self):
        with tempfile.TemporaryDirectory() as directory:
            empty_repository = Path(directory)
            self.assertFalse((empty_repository / 'org').exists())
            self.assertFalse((empty_repository / 'gates').exists())
            with mock.patch.dict(globals(), ROOT=empty_repository):
                DiscoveryMainPreservationTests.setUpClass()
                fixture = DiscoveryMainPreservationTests('test_original_archives_and_live_proofs')
                try:
                    fixture.setUp()
                    fixture.verify()
                finally:
                    fixture.doCleanups()


if __name__ == '__main__':
    unittest.main()
