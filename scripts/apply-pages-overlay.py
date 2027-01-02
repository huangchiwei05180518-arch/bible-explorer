from pathlib import Path
from hashlib import sha256
from stat import S_ISREG,S_ISDIR
import os, shutil
BASE={"index.html":"e22d6c865533abe1f4a792748908221e40b03b2404d04e0264a7074c63e92636","study.js":"d19638debccb2c2f240d63c3164b4d073a030f28fc681fe8f7df660b02343348","song-cross.js":"a948840009cc4d7fb06913853c7e7660025b4c520c30e45924e25c4231010c90","study-word-notes.js":"f4cd6c2e63bd04cc4c7adcb441a5fac690379e2db6825e08e4f88c072e27ebcd","bible-reading.js":"4861d3ca9ca0ec26bef8ea8900d49b7e05b78ff085366bb20f8eedf4f85b5a4e","old-testament-index.html":"2f0c6a733d9e9ebd6e67857f3cf54e26fd4375b5793b4286fa7ca15fe861698b","tabernacle-model.js":"3612209ef324b5abc9968b1b2b3a922d3ded01cfbe72ceaff39c4790d3e3a0b2","tabernacle-model.css":"f5150f3aced204427c7df18296f69ed1cdb8ebc82d94967cd8f79b2e81824c7e","study.html":"69407ca8ff50de4fd5c582679a2b18a6d87119d4aecc160305f64c9c5e5fd2f2","genealogy.html":"4624e9af48b37c822bdfb6afc765aba38cb9e0d5b03d0986d176255dc94ac1de","song-hymn/heavenly-vision/index.html":"3575f26e663000c8676f793f02d02cd752485096c9b306018defc09f453eeb61","song-hymn/heavenly-vision/score.pdf":"a9d5a609c2cfcf3a7a28ea8fb98bb3a4851ad706b1b8a3a6169155476075b17c"}
NEXT={"index.html":"efc416a8597b01d92ab5d01a8ef82b10b3d5920a4f4e1ef50d3cccd4bbe7bbbd","study.js":"19393c41f3f3f71af92ff49866ceb00a830c22cb81c432be3c29500281ee488b","song-cross.js":"9f64b82a4fd17ffe35173dbbc454273924a948df4cef6c96b7fb0bd2f0050474","study-word-notes.js":"0a97f48ce0775f7bdc923b6f502e4f1040db3058541a90165c946d5fcbad8308","bible-reading.js":"1f2d7444a2a068cb7c23b07eb68f2149a2dbfab1fea629a0996cd11f4bcdcc5a","old-testament-index.html":"ebd8713b3ad6beef8e84d93112045f46b7fb95ec400e4b888df6eaafcce3a8f9","new-testament-index.html":"f6d655b389741fd5d11b2e8ade8fe020033744b09db17e4666da69bfd96c4178","tabernacle-model.js":"050dc42a887d18ccb664b19d77bd8bccb197ba55b842fedc7abd5c52154f2ab4","tabernacle-model.css":"f3bb15b7c6fde29caae7c975c3919362772a404dbdf1b96cc1fbc6ec80f1338c","study.html":"160dbdd388d61f69b7a65c8e452402b1713f140d10a85000c1460107c472b8cb","camp.html":"d62b483d5357b891511aaac3a88fef26c1fabc6106767f91fc5591d944c06ecc","priest-garments.html":"aa4dc0e77aeb29afc0e74d719ff32bc045b750648006839e09ef752ff9a8a072","offerings.html":"fcbed0c16e722e5efaa30d4c2e576963eb1c73aaefb129bed8ead12565bafdf8","offerings-legacy.html":"b20ffa29bffb6e704b95cc3581705a46a18b52a603e2582066dcd06a695d8283","offerings-cow-preview.html":"a99044b39f9f88f35c46fc3d30d3bf636b5fe0a09be99a09460382ebe5a5c53f","genealogy.html":"f87899ff54d93add1e515e9c76ac00c3363b7d0a967984373e2e6ff24109946f","song-hymn/heavenly-vision/chord-comparison-ab.pdf":"3c9eac28239273003a8eb9819ae11f4ebe5d8cd954202fd2437a110c87487332","song-hymn/heavenly-vision/index.html":"7d0951575b57d0a89d3454768e453e2867c5dd088cae672f8eea311126f128c4","song-hymn/heavenly-vision/score.pdf":"ea397d9abc4e47d88ab03c8c67019f469e6c5c7af60b78480ecbf0a84b3ded80","404.html":"4f94f9125215dba228a30566a8c6856008107c966b0ff95067bed02ced34a5fb"}
ADDED={"new-testament-index.html","camp.html","priest-garments.html","offerings.html","offerings-legacy.html","offerings-cow-preview.html","song-hymn/heavenly-vision/chord-comparison-ab.pdf","404.html"}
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
expected_dirs={p.as_posix() for k in NEXT for p in Path(k).parents if p!=Path('.')}
actual_dirs={(Path(folder)/name).relative_to(OVERLAY).as_posix() for folder,dirs,files in os.walk(OVERLAY) for name in dirs}
require(snapshot(OVERLAY)==NEXT and actual_dirs==expected_dirs,'Unexpected overlay path or digest')
require(all(before.get(k)==v for k,v in BASE.items()),'Base file differs')
for k in sorted(NEXT): shutil.copyfile(OVERLAY/k,ROOT/k)
after=snapshot(ROOT)
require(set(after)==set(before)|ADDED and {k for k in before if after[k]!=before[k]}==set(BASE),'Unexpected changes')
require(all(after[k]==v for k,v in NEXT.items()),'Candidate file differs')
print('Pages: exactly 12 verified files replaced and 8 new pages added; all other ZIP bytes per path unchanged')
