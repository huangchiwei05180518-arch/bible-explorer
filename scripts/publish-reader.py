from pathlib import Path, PurePosixPath
import hashlib, io, json, stat, zipfile

ROOT = Path('_site')
RELEASE = Path('reader-release')
TARGET = ROOT / 'reader'

def require(ok, message):
    if not ok: raise SystemExit(message)

def sha(data): return hashlib.sha256(data).hexdigest()
def safe_path(name):
    p = PurePosixPath(name)
    require(not p.is_absolute() and name == p.as_posix() and '\\' not in name and all(x not in ('', '.', '..') for x in p.parts), 'Unsafe release file path')
    require(len(p.parts) > 0 and not any(x.startswith('.') for x in p.parts), 'Hidden release file path')
    return p

def snapshot(root):
    paths = {}
    for p in root.rglob('*'):
        require(not p.is_symlink(), 'Unexpected symlink')
        if p.is_file(): paths[p.relative_to(root).as_posix()] = sha(p.read_bytes())
    return paths

require(ROOT.is_dir() and not TARGET.exists(), 'Reader path already exists or baseline is missing')
manifest_bytes = (RELEASE/'manifest.json').read_bytes()
require(sha(manifest_bytes) == '133e145044d16a2f8371e4adeb058301fc833b7128b4f0cf41fa9a335a6da752', 'Fixed release manifest SHA mismatch')
manifest = json.loads(manifest_bytes)
require(manifest['scope'] == 'four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900-acts-28-owner-authored-legacy-draft-2793-rom-1-3-owner-authored-legacy-draft-6733-rom-4-6-owner-authored-legacy-draft-5680-rom-7-9-owner-authored-legacy-draft-7953-rom-10-12-owner-authored-legacy-draft-5925-rom-13-15-owner-authored-legacy-draft-5651-1cor-1-3-owner-authored-legacy-draft-5283-1cor-4-6-owner-authored-legacy-draft-4528', 'Unexpected release scope')
require(len(manifest['parts']) == len({p['path'] for p in manifest['parts']}), 'Duplicate part path')
expected_parts = {'manifest.json'} | {p['path'] for p in manifest['parts']}
require(set(snapshot(RELEASE)) == expected_parts, 'Unlisted or missing release source file')
chunks = []
for i, part in enumerate(manifest['parts'], 1):
    require(part['path'] == f'part-{i:04d}.bin', 'Unexpected part name or order')
    data = (RELEASE / part['path']).read_bytes()
    require(len(data)==part['bytes'] and sha(data)==part['sha256'], 'Release part byte or hash mismatch')
    chunks.append(data)
archive = b''.join(chunks)
require(len(archive)==manifest['archiveBytes'] and sha(archive)==manifest['archiveSHA256'], 'Complete archive mismatch')
expected = {row['path']: row for row in manifest['files']}
require(len(expected)==len(manifest['files']) and 'index.html' in expected, 'Bad release-file manifest')
# The exact allowlist was approved outside CI; never copy unlisted paths or old private material.
for name in expected:
    safe_path(name)
    require(PurePosixPath(name).suffix in ('.html','.css','.js','.mjs','.json','.gz','.txt','.md','.svg','.png','.webp','.woff','.woff2'), 'Unexpected file extension')
before = snapshot(ROOT)
with zipfile.ZipFile(io.BytesIO(archive)) as z:
    members = z.infolist()
    require(z.testzip() is None, 'CRC failed')
    require(len(members)==len(expected) and {m.filename for m in members}==set(expected), 'Archive is not the exact allowlist')
    checked = []
    for m in members:
        p = safe_path(m.filename)
        mode = stat.S_IFMT(m.external_attr >> 16)
        require(not m.is_dir() and mode in (0, stat.S_IFREG), 'Nonregular archive entry')
        info = expected[m.filename]
        data = z.read(m)
        require(len(data)==info['bytes'] and sha(data)==info['sha256'], 'Entry exact hash mismatch')
        checked.append((p,data))
    for p,data in checked:
        target = TARGET.joinpath(*p.parts)
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(data)
after = snapshot(ROOT)
require(all(after.get(k)==v for k,v in before.items()), 'Existing Pages content changed')
require(set(after)-set(before)=={'reader/'+p for p in expected}, 'Unexpected new Pages path')
require(all(after['reader/'+p]==row['sha256'] for p,row in expected.items()), 'Published-tree file mismatch')
print(f'Reader release: {len(expected)} verified files, {len(before)} existing files untouched, archive {sha(archive)}')
