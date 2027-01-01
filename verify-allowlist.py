#!/usr/bin/env python3
import hashlib,json,subprocess,pathlib,gzip
S=lambda b:hashlib.sha256(b).hexdigest()
root=pathlib.Path('.').resolve()
expected={'browser-ci.mjs': '6d51a32e6cba92bdbc9e7c46c6b101da451ac209c603e0cf6f554dcbfebe63aa', 'qa-manifest.json': '038b9ebe878111fe46e636e63dc13808dbc21d28f583f2d3f07275db55f4b99f', 'qa-reader-m13/books.js': '8513083b729a6beacf31adcc9c21e609ddd53b5b0be7a8639857cbdfddc27db6', 'qa-reader-m13/data/open-editions/search/elb1905.json.gz': '3ba2925c93643fbfe7cb798da8c8b6f2e6aa1d933f64d5b7dd1a51267b75be41', 'qa-reader-m13/data/recovery/search/recovery-en.json.gz': 'c0ed2cec28a8d5c8d0c1f849ba9f929046e31bdb0ce7896514f5f96763324829', 'qa-reader-m13/data/recovery/search/recovery-ko.json.gz': 'f6aee1bb42578888f8719c3525ed790c6cbece727e0cc8404861d2d00e4a254e', 'qa-reader-m13/data/recovery/search/recovery-zh.json.gz': '1b625dcd93d04343a77e01a07cc35d5c3e2a61b0b03deec829553ffc1ae0206c', 'qa-reader-m13/index.html': '54d55cae213b466cb6e0a8407a74cf6df988a99ff09c86002c4e510f889e00cb', 'qa-reader-m13/local-coordinate.js': 'ef0c29200d5abfb802658b65c7cdaae5d2b42d33d9ba85a2a9fac6e20c3eb18d', 'qa-reader-m13/local-state.js': '377675c29beebf3814f8e3d3e3195254acc936e8afed68dfe3319fa1bdd9004a', 'qa-reader-m13/reading-core.js': '84cd168176e02e0b505ebf997f9524209b9139c62bd484660c78162add80fbfa', 'qa-reader-m13/reading.css': 'ca4d260fbfbeb3e7cd6f22866107e315c3e73069ee7c1e6b4d863181bacbff69', 'qa-reader-m13/reading.js': 'a7964f73666c4d63ea7535dbc590c8bf0eaae218eb3acb74a9a04e33b11368c8', 'qa-reader-m13/search-worker.js': '35baa1f51d66f9c323230b31ba4e2d9ad550b52f612e5be870ef16d45ee6a916'}
control={'.github/workflows/reader-synthetic-qa.yml','verify-allowlist.py'}
main='a8517c1e6aed9d46d8ffa800e11d0029039a8f25'
first='6e9819f73d6ab0f23f3f5762b76db797bc84b376'
second='1569ccb9563cd0f8ccf3204431fc8c59b4b30f69'
assert subprocess.check_output(['git','rev-parse','HEAD^']).decode().strip()==second
assert subprocess.check_output(['git','rev-parse','HEAD~2']).decode().strip()==first
assert subprocess.check_output(['git','rev-parse','HEAD~3']).decode().strip()==main
diagnostic_diff=subprocess.check_output(['git','diff-tree','--no-commit-id','--name-status','-r','-z',second,'HEAD']).decode().rstrip('\0').split('\0')
assert len(diagnostic_diff)==6 and all(diagnostic_diff[i]=='M' for i in range(0,6,2)) and set(diagnostic_diff[1::2])=={'.github/workflows/reader-synthetic-qa.yml','browser-ci.mjs','verify-allowlist.py'}, 'Only exact single diagnostic and gate changes permitted'
raw=subprocess.check_output(['git','diff-tree','--no-commit-id','--name-status','-r','-z',main,'HEAD']).decode().rstrip('\0').split('\0')
assert len(raw)==32 and all(raw[i]=='A' for i in range(0,len(raw),2)), 'Only additions permitted'
tracked=set(raw[1::2]);assert tracked==set(expected)|control, 'Unapproved branch delta: '+repr(sorted(tracked^(set(expected)|control)))
materialized={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and '.git' not in p.relative_to(root).parts}
assert materialized==tracked, 'Only synthetic files in sparse checkout'
for name,digest in expected.items():
 p=root/name;assert p.is_file() and not p.is_symlink() and S(p.read_bytes())==digest,name
for name in control:assert (root/name).is_file() and not (root/name).is_symlink()
for name in expected:
 if name.endswith('.gz'):
  x=json.loads(gzip.decompress((root/name).read_bytes()));assert set(x)=={'version','books'}
  for book,chapters in x['books'].items():
   for ch,verses in chapters.items():
    for v,t in verses.items():assert t=='' or t==f"QA_SYNTHETIC_TOKEN {x['version']} {book}.{ch}.{v}"
html=(root/'qa-reader-m13/index.html').read_text();assert 'QA ONLY' in html and 'https://' not in html
js=(root/'qa-reader-m13/local-state.js').read_text();assert js.count('bible-explorer.reader.qa.synthetic.m13.v1')==1 and 'bible-explorer.reader.local.v1' not in js
print('Verified 16 new exact approved paths, main parent unchanged; 4 gzip synthetic, no original text; no external links or real storage key.')
