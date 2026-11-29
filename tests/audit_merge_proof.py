"""Generic immutable-source and append-only integration verifier for workflow tests."""
from pathlib import Path
import hashlib
import json
import re
import subprocess


def sha(data):
    return hashlib.sha256(data).hexdigest()


def fail(condition, message):
    if not condition:
        raise ValueError(message)


def git(root, *args):
    return subprocess.check_output(['git', '-C', str(root), *args])


def blobs(root, refs):
    """Read exact Git blobs in one bounded local process, preserving binary bytes."""
    data = subprocess.check_output(['git', '-C', str(root), 'cat-file', '--batch'], input=('\n'.join(refs) + '\n').encode())
    position, result = 0, []
    for _ in refs:
        end = data.index(b'\n', position)
        header = data[position:end].split()
        fail(len(header) == 3 and header[1] == b'blob', 'missing source blob')
        size = int(header[2])
        position = end + 1
        result.append(data[position:position + size])
        position += size + 1
    fail(position == len(data), 'unexpected batch source bytes')
    return result


def load(path):
    return json.loads(path.read_text())


def rows(data):
    return [json.loads(line) for line in data.splitlines()]


def record_hash(record):
    return sha(json.dumps({k: v for k, v in record.items() if k != 'hash'}, sort_keys=True, separators=(',', ':')).encode())


def chain(data):
    previous = None
    seen = set()
    for row in rows(data):
        fail(row['id'] not in seen, 'duplicate ledger id')
        fail(row['prev_hash'] == previous and row['hash'] == record_hash(row), 'invalid ledger chain')
        previous = row['hash']
        seen.add(row['id'])


def verify_archives(root, base_path, origins, ancestor, check_git):
    base = root / base_path
    manifest = load(base / 'manifest.json')
    fail(manifest['sources'] == origins and manifest['ancestor'] == ancestor, 'fixed origins changed')
    seen = set()
    git_blobs = blobs(root, [f"{entry['source']}:{entry['path']}" for entry in manifest['files']]) if check_git else []
    for index, entry in enumerate(manifest['files']):
        side, path = entry['side'], entry['path']
        fail((side, path) not in seen, 'duplicate archive entry')
        seen.add((side, path))
        fail(entry['source'] == manifest['sources'][side], 'archive origin mismatch')
        data = (base / side / path).read_bytes()
        fail(len(data) == entry['size'] and sha(data) == entry['sha256'], 'archive bytes changed')
        if check_git:
            fail(data == git_blobs[index], 'archive differs from Git source')
    for side, source in manifest['sources'].items():
        if check_git:
            expected_paths = set(git(root, 'ls-tree', '-r', '--name-only', source).decode().splitlines())
            fail({path for entry_side, path in seen if entry_side == side} == expected_paths, 'incomplete source archive inventory')
        chain((base / side / 'gates/ledger.jsonl').read_bytes())
    for path, digest in load(base / 'old-archives.json').items():
        fail(sha((root / path).read_bytes()) == digest, 'older immutable archive changed')
    return manifest


def import_stream(base, base_path, path, kind, import_prefix):
    main = (base / 'main' / path).read_bytes()
    feature = (base / 'operational-feature' / path).read_bytes()
    originals, canonical = rows(feature), rows(main)
    shared = {json.dumps(row, sort_keys=True): row for row in canonical}
    used = {row['id'] for row in canonical}
    mapping, appended = [], []
    next_memory = max(int(row['id'][4:]) for row in canonical) + 1 if kind == 'memory' else 0
    for original in originals:
        key = json.dumps(original, sort_keys=True)
        provenance = {'source': load(base / 'manifest.json')['sources']['operational-feature'],
                      'original_id': original['id'], 'original_hash': original.get('hash', sha(json.dumps(original, sort_keys=True).encode())),
                      'original_content_hash': sha(json.dumps(original, sort_keys=True).encode()),
                      'archive': str(base_path / 'operational-feature' / path)}
        if key in shared:
            target = original['id']
            status = 'shared'
        else:
            target = import_prefix + original['id'] if kind == 'ledger' else f'mem-{next_memory:04d}'
            if kind == 'memory':
                next_memory += 1
            fail(target not in used, 'import id collision')
            row = dict(original, id=target, origin=provenance)
            if kind == 'ledger':
                row['prev_hash'] = canonical[-1]['hash']
                row['hash'] = record_hash(row)
            canonical.append(row)
            appended.append(row)
            used.add(target)
            status = 'imported'
        mapping.append(dict(provenance, canonical_id=target, status=status))
    suffix = ''.join(json.dumps(row, sort_keys=True) + '\n' for row in appended).encode()
    return main + suffix, mapping


def replace_ids(text, mapping):
    return re.sub(r'(?<![A-Za-z0-9_-])(?:' + '|'.join(re.escape(x) for x in sorted(mapping, key=len, reverse=True)) + r')(?![A-Za-z0-9_-])', lambda m: mapping[m.group()], text) if mapping else text


def review_union(main_status, feature_status, import_prefix):
    queue = lambda text: [line for line in text.splitlines() if line.startswith('  - { id:')]
    main_queue, feature_queue = queue(main_status), queue(feature_status)
    by_id = {re.search(r'id: ([^,]+)', line)[1]: line for line in main_queue}
    additions, mapping = [], []
    for line in feature_queue:
        original = re.search(r'id: ([^,]+)', line)[1]
        target = original
        if original in by_id and by_id[original] != line:
            target = import_prefix + original
            fail(target not in by_id, 'review alias collision')
        if original not in by_id or target != original:
            additions.append(line.replace('id: ' + original + ',', 'id: ' + target + ',', 1))
        mapping.append({'original_id': original, 'canonical_id': target})
    return main_queue + additions, mapping


def verify(root, *, base_path, origins, ancestor, import_prefix, feature_prefixes, check_git=True):
    """Verify against trusted caller-supplied sources, never mutable live repo state."""
    base = root / base_path
    manifest = verify_archives(root, base_path, origins, ancestor, check_git)
    for path, kind in [('gates/ledger.jsonl', 'ledger'), ('org/memory/events.jsonl', 'memory')]:
        expected, mapping = import_stream(base, base_path, path, kind, import_prefix)
        fail(load(base / (kind + '-imports.json')) == mapping, 'missing/duplicate/wrong origin import mapping')
        actual = (root / path).read_bytes()
        fail(actual.startswith(expected), 'main exact prefix or historical imports changed')
        parsed = rows(actual)
        fail(len({row['id'] for row in parsed}) == len(parsed), 'duplicate canonical id')
        if kind == 'ledger':
            chain(actual)
    for path in (base / 'main/org/messages').glob('*.md'):
        fail((root / 'org/messages' / path.name).read_bytes() == path.read_bytes(), 'main canonical message changed')
    mappings = load(base / 'message-map.json')
    original_paths = sorted((base / 'operational-feature/org/messages').glob('*.md'))
    fail(len(mappings) == len(original_paths) and len({r['original_id'] for r in mappings}) == len(mappings), 'missing/duplicate message mapping')
    aliases = {r['original_id']: r['canonical_id'] for r in mappings if r['original_id'] != r['canonical_id']}
    fail(len(set(aliases.values())) == len(aliases), 'duplicate message alias')
    for row, original in zip(mappings, original_paths):
        fail(row['original_id'] == original.stem and row['original_sha256'] == sha(original.read_bytes()), 'wrong message origin')
        target = row['canonical_id']
        if target != original.stem:
            fail(target not in manifest['reserved_message_ids'], 'reserved operational id overwritten')
        expected = original.read_text() if (base / 'main/org/messages' / original.name).exists() and target == original.stem else replace_ids(original.read_text(), aliases)
        fail((root / 'org/messages' / (target + '.md')).read_text() == expected, 'wrong alias or dangling reference')
    expected_paths = {str(Path('org/messages') / (row['canonical_id'] + '.md')) for row in mappings
                      if row['canonical_id'] != row['original_id'] or not (base / 'main/org/messages' / (row['original_id'] + '.md')).exists()}
    for name in manifest['feature_owned_paths']:
        archived = base / 'operational-feature' / name
        if name.startswith(feature_prefixes) and name.endswith(('.md', '.yaml', '.json')) and archived.exists():
            if replace_ids(archived.read_text(), aliases) != archived.read_text():
                expected_paths.add(name)
    remaps = load(base / 'reference-remaps.json')
    fail(len(remaps) == len(expected_paths) and {r['path'] for r in remaps} == expected_paths, 'missing/duplicate feature reference remap')
    for entry in remaps:
        before = (root / entry['archive']).read_bytes()
        after = replace_ids(before.decode(), aliases).encode()
        fail(sha(before) == entry['before_sha256'] and sha(after) == entry['after_sha256']
             and (root / entry['path']).read_bytes() == after, 'feature reference remap changed')
    status = (root / 'org/status.yaml').read_text()
    source_status = (base / 'operational-feature/org/status.yaml').read_text()
    combined_queue, expected_map = review_union((base / 'main/org/status.yaml').read_text(), source_status, import_prefix)
    fail(load(base / 'review-map.json') == expected_map, 'review alias/origin mapping changed')
    for line in combined_queue:
        fail(line in status.splitlines(), 'lost or changed original review semantics')
    for path in (base / 'operational-feature/org/loop').glob('*'):
        if path.is_file():
            fail((root / 'org/loop' / path.name).read_bytes() == path.read_bytes(), 'completed feature loop changed')
