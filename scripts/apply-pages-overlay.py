from pathlib import Path
from hashlib import sha256
from stat import S_ISREG,S_ISDIR
import os, shutil
BASE={"index.html":"e22d6c865533abe1f4a792748908221e40b03b2404d04e0264a7074c63e92636","study.js":"d19638debccb2c2f240d63c3164b4d073a030f28fc681fe8f7df660b02343348","song-cross.js":"a948840009cc4d7fb06913853c7e7660025b4c520c30e45924e25c4231010c90","study-word-notes.js":"f4cd6c2e63bd04cc4c7adcb441a5fac690379e2db6825e08e4f88c072e27ebcd","bible-reading.js":"4861d3ca9ca0ec26bef8ea8900d49b7e05b78ff085366bb20f8eedf4f85b5a4e","old-testament-index.html":"2f0c6a733d9e9ebd6e67857f3cf54e26fd4375b5793b4286fa7ca15fe861698b","tabernacle-model.js":"3612209ef324b5abc9968b1b2b3a922d3ded01cfbe72ceaff39c4790d3e3a0b2","tabernacle-model.css":"f5150f3aced204427c7df18296f69ed1cdb8ebc82d94967cd8f79b2e81824c7e","study.html":"69407ca8ff50de4fd5c582679a2b18a6d87119d4aecc160305f64c9c5e5fd2f2"}
NEXT={"index.html":"d84800e8e1204a4d2c30c2631f41a59ada1fa515558d0915192a005a334e2a21","study.js":"962cdb4b9399295e24a85d2f9a8fe6ec65d587208e927f8c531e9fb187436ec9","song-cross.js":"610b04b72aa74cd6272465ca849860307d43f03ec2f353b5fdaadda323e24d06","study-word-notes.js":"d8b6964e386aba7eb0c8218ac473d14de3a8142c8ac15272e8e22c1ca0ed39e0","bible-reading.js":"c3d8f8701d8b6f21392c39d175ade23f5263ea8d07c5afee547e2e5ff7547d98","old-testament-index.html":"da7ee0db2d16c915d82f355f8163e44e48b53cdf6b67cd9281a864cbd3b67c05","new-testament-index.html":"28b214f3a8f77df593fe828303fcf603cfebbbb85f8d2dfb1437d4e035436c78","tabernacle-model.js":"050dc42a887d18ccb664b19d77bd8bccb197ba55b842fedc7abd5c52154f2ab4","tabernacle-model.css":"f3bb15b7c6fde29caae7c975c3919362772a404dbdf1b96cc1fbc6ec80f1338c","study.html":"460735477c7514cf365948261fd14050a9593b76acf266fa5fd684fd5f8fc5f5","camp.html":"6549f358673af93021b58ae325897cd934a1f689bdfb04447861f63a4074af02","priest-garments.html":"5d1ea1a49e687ed9ae1124d1d9ee3bd8da24bd03f16405eb55df4ab0776dac91","offerings.html":"1ce2f7a6138765017aea6aa23e03ece01b3a2536403826270f5cd9a28d703438"}
ADDED={"new-testament-index.html","camp.html","priest-garments.html","offerings.html"}
ROOT=Path('_site')
OVERLAY=Path('pages-overlay')
def require(ok, why):
    if not ok: raise SystemExit(why)
def digest(p): return sha256(p.read_bytes()).hexdigest()
def snapshot(root):
    require(root.exists() and S_ISDIR(root.lstat().st_mode), 'Not a regular directory')
    result={}
    for folder,dirs,files in os.walk(root):
        for name in dirs:
            require(S_ISDIR((Path(folder)/name).lstat().st_mode), 'Unapproved directory entry')
        for name in files:
            p=Path(folder)/name
            require(S_ISREG(p.lstat().st_mode), 'Unapproved file entry')
            result[p.relative_to(root).as_posix()]=digest(p)
    return result
require(digest(Path('bible-site.zip'))=='07638d3ef5a76e592b2460afc1206acf573c0535e8ad9fe31aa382e4fd9697f9','Unexpected ZIP digest')
before=snapshot(ROOT)
require(len(before)==3311 and 'scripture-login-test.html' not in before, 'Unexpected base inventory')
require(set(BASE).isdisjoint(ADDED) and set(NEXT)==set(BASE)|ADDED and ADDED.isdisjoint(before), 'Unexpected new file inventory')
require(snapshot(OVERLAY)==NEXT and {p.name for p in OVERLAY.iterdir()}==NEXT.keys(),'Unexpected overlay path or digest')
require(all(before.get(k)==v for k,v in BASE.items()),'Base file differs')
for k in sorted(NEXT): shutil.copyfile(OVERLAY/k,ROOT/k)
after=snapshot(ROOT)
require(set(after)==set(before)|ADDED and {k for k in before if after[k]!=before[k]}==set(BASE),'Unexpected changes')
require(all(after[k]==v for k,v in NEXT.items()),'Candidate file differs')
print('Pages: exactly nine verified files replaced and four new pages added; all other ZIP bytes per path unchanged')
