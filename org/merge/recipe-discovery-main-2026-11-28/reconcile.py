#!/usr/bin/env python3
"""Reproduce and verify this fixed-tip, append-only local audit integration."""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys

BASE = Path('org/merge/recipe-discovery-main-2026-11-28')
INITIAL_MAIN = '0ac01fa0189139b66db67d482b087bc4c9689cb9'
MAIN = '9d20309812fe732cd11453a20d62e089706774f2'
FEATURE = '55a8f0021d1d04df03c3d4eb470b7111971e9288'
ANCESTOR = 'a39fea1711c6aa4ca12e9a2b87bafdee7a76f509'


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


def dump(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2, sort_keys=True) + '\n')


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


def selected(path):
    return (path in ['AGENTS.md', 'org/protocol.md', 'workflow-graph.yaml', 'gates/ledger.jsonl', 'org/status.yaml']
            or path.startswith(('org/messages/', 'org/memory/', 'org/loop/'))
            or (path.startswith('org/reviews/') and any(name in path for name in ['recipe-discovery', 'recipe-search-ingredient-gate', 'retained-plan-week-dropdown']))
            or any(path.startswith(prefix + feature) for prefix in ['intent/', 'org/reviews/']
                   for feature in ['recipe-discovery', 'recipe-search-ingredient-gate', 'retained-plan-week-dropdown', 'design-recipe-discovery', 'code-recipe-discovery', 'security-recipe-discovery']))


def capture(root):
    base = root / BASE
    fail(not (base / 'manifest.json').exists(), 'archive already captured')
    operational = git(root, 'rev-parse', 'HEAD').decode().strip()
    sources = {'initial-main': INITIAL_MAIN, 'main': MAIN, 'feature': FEATURE, 'operational-feature': operational}
    entries = []
    inventories = set(p.stem for p in (root / 'org/messages').glob('*.md'))
    for side, source in sources.items():
        for path in git(root, 'ls-tree', '-r', '--name-only', source).decode().splitlines():
            if not selected(path):
                continue
            data = git(root, 'show', f'{source}:{path}')
            target = base / side / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            entries.append({'side': side, 'source': source, 'path': path, 'size': len(data), 'sha256': sha(data)})
            if path.startswith('org/messages/'):
                inventories.add(Path(path).stem)
    old = {str(p.relative_to(root)): sha(p.read_bytes()) for p in (root / 'org/merge').rglob('*')
           if p.is_file() and BASE not in p.relative_to(root).parents}
    dump(base / 'old-archives.json', old)
    dump(base / 'manifest.json', {'sources': sources, 'ancestor': ANCESTOR, 'files': entries,
                                'reserved_message_ids': sorted(inventories),
                                'feature_owned_paths': git(root, 'diff', '--name-only', ANCESTOR, operational).decode().splitlines(),
                                'initial_to_revised_main_paths': git(root, 'diff', '--name-only', INITIAL_MAIN, MAIN).decode().splitlines()})
    (base / 'incoming-main-paths.txt').write_bytes(git(root, 'diff', '--name-only', ANCESTOR, MAIN))
    verify_archives(root, True)
    print(f'Captured {len(entries)} immutable blobs from four sources; old archives {len(old)}')


def verify_archives(root, check_git):
    base = root / BASE
    manifest = load(base / 'manifest.json')
    fail(manifest['sources']['main'] == MAIN and manifest['sources']['feature'] == FEATURE
         and manifest['sources']['initial-main'] == INITIAL_MAIN and manifest['ancestor'] == ANCESTOR, 'fixed origins changed')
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
            expected_paths = {p for p in git(root, 'ls-tree', '-r', '--name-only', source).decode().splitlines() if selected(p)}
            fail({path for entry_side, path in seen if entry_side == side} == expected_paths, 'incomplete source archive inventory')
        chain((base / side / 'gates/ledger.jsonl').read_bytes())
    for path, digest in load(base / 'old-archives.json').items():
        fail(sha((root / path).read_bytes()) == digest, 'older immutable archive changed')
    return manifest


def import_stream(base, path, kind):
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
                      'archive': str(BASE / 'operational-feature' / path)}
        if key in shared:
            target = original['id']
            status = 'shared'
        else:
            target = ('import-recipe-discovery-' + original['id']) if kind == 'ledger' else f'mem-{next_memory:04d}'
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



def review_union(main_status, feature_status):
    queue = lambda text: [line for line in text.splitlines() if line.startswith('  - { id:')]
    main_queue, feature_queue = queue(main_status), queue(feature_status)
    by_id = {re.search(r'id: ([^,]+)', line)[1]: line for line in main_queue}
    additions, mapping = [], []
    for line in feature_queue:
        original = re.search(r'id: ([^,]+)', line)[1]
        target = original
        if original in by_id and by_id[original] != line:
            target = 'import-recipe-discovery-' + original
            fail(target not in by_id, 'review alias collision')
        if original not in by_id or target != original:
            additions.append(line.replace('id: ' + original + ',', 'id: ' + target + ',', 1))
        mapping.append({'original_id': original, 'canonical_id': target})
    return main_queue + additions, mapping


def reconcile(root):
    base = root / BASE
    manifest = verify_archives(root, True)
    fail(not (base / 'ledger-imports.json').exists(), 'apply only once; use verify afterward')
    for path, kind in [('gates/ledger.jsonl', 'ledger'), ('org/memory/events.jsonl', 'memory')]:
        data, mapping = import_stream(base, path, kind)
        (root / path).write_bytes(data)
        dump(base / (kind + '-imports.json'), mapping)
    reserved = set(manifest['reserved_message_ids']) | {p.stem for p in (root / 'org/messages').glob('*.md')}
    maxima = {}
    for name in reserved:
        match = re.fullmatch(r'(.+)-(\d{4})', name)
        if match:
            maxima[match[1]] = max(maxima.get(match[1], 0), int(match[2]))
    messages, aliases = [], {}
    main_messages = base / 'main/org/messages'
    feature_messages = base / 'operational-feature/org/messages'
    for path in sorted(feature_messages.glob('*.md')):
        original = path.stem
        incoming = main_messages / path.name
        canonical = original
        if incoming.exists() and incoming.read_bytes() != path.read_bytes():
            role = original.rsplit('-', 1)[0]
            maxima[role] += 1
            canonical = f'{role}-{maxima[role]:04d}'
            fail(canonical not in reserved, 'reserved message overwrite')
            reserved.add(canonical)
            aliases[original] = canonical
        messages.append({'original_id': original, 'canonical_id': canonical, 'original_sha256': sha(path.read_bytes())})
    # A post-capture record may not be overwritten by canonicalization.
    unmerged = set(git(root, 'diff', '--name-only', '--diff-filter=U').decode().splitlines())
    for path in main_messages.glob('*.md'):
        live = root / 'org/messages' / path.name
        captured = feature_messages / path.name
        fail(str(live.relative_to(root)) in unmerged or not live.exists() or live.read_bytes() == path.read_bytes()
             or (captured.exists() and live.read_bytes() == captured.read_bytes()),
             'unexpected post-capture canonical message change')
    for path in main_messages.glob('*.md'):
        (root / 'org/messages' / path.name).write_bytes(path.read_bytes())
    remaps = []
    for row in messages:
        old = feature_messages / (row['original_id'] + '.md')
        destination = root / 'org/messages' / (row['canonical_id'] + '.md')
        if (main_messages / old.name).exists() and row['canonical_id'] == row['original_id']:
            continue
        data = replace_ids(old.read_text(), aliases).encode()
        destination.write_bytes(data)
        remaps.append({'path': str(destination.relative_to(root)), 'archive': str(old.relative_to(root)),
                       'before_sha256': sha(old.read_bytes()), 'after_sha256': sha(data)})
    feature_paths = manifest['feature_owned_paths']
    for name in feature_paths:
        if not name.startswith(('intent/recipe-discovery', 'org/reviews/')) or not name.endswith(('.md', '.yaml', '.json')):
            continue
        old = base / 'operational-feature' / name
        if not old.exists():
            continue
        text = old.read_text()
        changed = replace_ids(text, aliases)
        if changed != text:
            (root / name).write_text(changed)
            remaps.append({'path': name, 'archive': str(old.relative_to(root)), 'before_sha256': sha(old.read_bytes()), 'after_sha256': sha(changed.encode())})
    dump(base / 'message-map.json', messages)
    dump(base / 'reference-remaps.json', remaps)
    # Status YAML has one-line queue records: preserve exact main entries, append distinct feature records.
    main_status = (base / 'main/org/status.yaml').read_text()
    feature_status = (base / 'operational-feature/org/status.yaml').read_text()
    combined_queue, review_map = review_union(main_status, feature_status)
    header = feature_status.split('review_queue:')[0]
    (root / 'org/status.yaml').write_text(header + 'review_queue:\n' + '\n'.join(combined_queue) + '\n')
    dump(base / 'review-map.json', review_map)
    verify(root, check_git=True)


def verify(root, check_git=True):
    base = root / BASE
    manifest = verify_archives(root, check_git)
    for path, kind in [('gates/ledger.jsonl', 'ledger'), ('org/memory/events.jsonl', 'memory')]:
        expected, mapping = import_stream(base, path, kind)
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
        if name.startswith(('intent/recipe-discovery', 'org/reviews/')) and name.endswith(('.md', '.yaml', '.json')) and archived.exists():
            if replace_ids(archived.read_text(), aliases) != archived.read_text():
                expected_paths.add(name)
    remaps = load(base / 'reference-remaps.json')
    fail(len(remaps) == len(expected_paths) and {r['path'] for r in remaps} == expected_paths, 'missing/duplicate feature reference remap')
    for entry in remaps:
        before = (root / entry['archive']).read_bytes()
        after = replace_ids(before.decode(), aliases).encode()
        fail(sha(before) == entry['before_sha256'] and sha(after) == entry['after_sha256']
             and (root / entry['path']).read_bytes() == after, 'feature reference remap changed')
    # All captured feature reviews must remain present under their documented alias.
    status = (root / 'org/status.yaml').read_text()
    source_status = (base / 'operational-feature/org/status.yaml').read_text()
    combined_queue, expected_map = review_union((base / 'main/org/status.yaml').read_text(), source_status)
    fail(load(base / 'review-map.json') == expected_map, 'review alias/origin mapping changed')
    for line in combined_queue:
        fail(line in status.splitlines(), 'lost or changed original review semantics')
    for path in (base / 'operational-feature/org/loop').glob('*'):
        if path.is_file():
            fail((root / 'org/loop' / path.name).read_bytes() == path.read_bytes(), 'completed feature loop changed')
    print('Preservation PASS: immutable origins, main prefixes, historical imports, aliases, references, solved loop')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[3]
    action = sys.argv[1] if len(sys.argv) > 1 else 'verify'
    {'capture': capture, 'apply': reconcile, 'verify': verify}[action](root)
