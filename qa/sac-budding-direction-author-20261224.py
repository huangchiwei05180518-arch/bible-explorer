import pathlib,hashlib,json,urllib.request,re,shutil,http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
root=pathlib.Path('qa-site');root.mkdir(exist_ok=True)
candidate=pathlib.Path('pages-overlay/offerings.html').read_bytes()
assert hashlib.sha256(candidate).hexdigest()=='2c59ca21e0442b7b6044142df91883abeb71d4cbc18c94c88ac974e15de71938'
(root/'offerings.html').write_bytes(candidate)
base='https://huangchiwei05180518-arch.github.io/bible-explorer/'
for rel in ['style.css',*[f'bible-chapters/Lev/{n}.json' for n in range(1,8)]]:
    p=root/rel;p.parent.mkdir(parents=True,exist_ok=True)
    with urllib.request.urlopen(base+rel,timeout=25) as f:p.write_bytes(f.read())
    if rel.endswith('.json'):assert isinstance(json.loads(p.read_bytes()),list)
    print('fixture',rel,hashlib.sha256(p.read_bytes()).hexdigest())
text=candidate.decode()
branches=json.loads(re.search(r'const branches=(\{.*\});',text).group(1))
assert len(branches)==23
assert sum(len(v['steps']) for v in branches.values())==106
assert sum(s['known'] for v in branches.values() for s in v['steps'])==48
assert sum(not s['known'] and s.get('locationMode')=='outside-view' for v in branches.values() for s in v['steps'])==6
assert sum(not s['known'] and s.get('locationMode')!='outside-view' for v in branches.values() for s in v['steps'])==52
assert sum(any(x['known'] for x in v['steps']) for v in branches.values())==22
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root.resolve())))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
evidence=pathlib.Path('qa-sac-direction-evidence');evidence.mkdir(exist_ok=True)
def jump(page,k):
    detail=page.locator('.sac-steps-more')
    if detail.get_attribute('open') is None:detail.locator('summary').click()
    detail.locator(f'button[data-sac-step="{k}"]').click()
def branch(page,b):page.locator('#sac-branch-select').select_option(b)
def eyes(page,yes):
    assert page.locator('#sac-eye-wrap').is_visible()==yes
    assert page.locator('.sac-map').first.is_visible()!=yes
    assert page.locator('#sac-view-toggle').get_attribute('aria-pressed')==str(yes).lower()
def direction(page,label=None):
    d=page.locator('#sac-direction-strip')
    assert d.is_visible()==bool(label)
    assert d.get_attribute('data-direction')==(label or '')
    if label:
        assert label in page.locator('#sac-direction-label').text_content()
        assert page.locator('#sac-direction-icon').get_attribute('d')
        # strip occupies its own layout space and can't cover the drawing
        box=d.bounding_box();mapel=page.locator('#sac-eye-map' if page.locator('#sac-eye-wrap').is_visible() else '.sac-map').first
        mb=mapel.bounding_box();assert box['y']+box['height']<=mb['y']+1
def eye_caption(page,label=None):
    assert page.locator('#sac-eye-wrap').is_visible()
    s=page.locator('#sac-eye-caption').text_content();assert '示意鏡頭望向：' in s
    expected=page.locator('#sac-eye-map').evaluate("x=>['東','東南','南','西南','西','西北','北','東北'][(Math.round(Number(x.dataset.yaw)/(Math.PI/4))+8)%8]")
    assert '示意鏡頭望向：'+expected in s
    if label:assert '經文位置：'+label in s
    else:assert '經文位置：壇北' not in s and '經文位置：壇東' not in s
def screen(page,name):
    if page.locator('#sac-direction-strip').is_visible():page.locator('#sac-direction-strip').scroll_into_view_if_needed()
    page.screenshot(path=str(evidence/name),full_page=True,animations='disabled')
def viewport(page,w):
    metrics=page.evaluate('({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})')
    assert metrics['inner']==w and metrics['scroll']<=metrics['client']+1,(w,metrics)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True)
 for w in [1920,1363,886,390,360]:
    context=b.new_context(viewport={'width':w,'height':950},reduced_motion='reduce')
    bad=[];errors=[];external=[]
    context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else (external.append('blocked'),r.abort()))
    page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
    page.goto(origin+'/offerings.html');page.locator('#sac-view-toggle').click();eyes(page,True)
    # Preserve first-person preference through unknown branch entry and known steps.
    branch(page,'sheep');eyes(page,False);assert page.locator('#sac-view-toggle').is_disabled();direction(page)
    jump(page,1);eyes(page,True);direction(page,'壇北');eye_caption(page,'壇北');viewport(page,w)
    screen(page,f'sheep-eye-{w}.png')
    branch(page,'bird');eyes(page,False);assert page.locator('#sac-view-toggle').is_disabled();direction(page)
    jump(page,2);eyes(page,True);direction(page,'壇東');eye_caption(page,'壇東');viewport(page,w)
    screen(page,f'bird-eye-{w}.png')
    # Return to sheep's saved 2/7. Preference still first.
    branch(page,'sheep');assert '2／7' in page.locator('#sac-step-title').text_content()
    eyes(page,True);direction(page,'壇北');eye_caption(page,'壇北')
    # Unknown plus graph-out transitions must never imply an eye view.
    branch(page,'sinhighPriest');jump(page,2);eyes(page,False);assert page.locator('#sac-view-toggle').is_disabled();direction(page)
    branch(page,'sinabilitySheep');eyes(page,False);direction(page)
    branch(page,'sheep');eyes(page,True);direction(page,'壇北')
    # Toggle third persists across known branch switch. Position positive only.
    page.locator('#sac-view-toggle').click();eyes(page,False);direction(page,'壇北')
    assert page.locator('#sac-cue-north').is_visible()
    screen(page,f'sheep-third-{w}.png')
    branch(page,'bird');eyes(page,False);direction(page,'壇東');assert page.locator('#sac-cue-east').is_visible()
    screen(page,f'bird-third-{w}.png')
    branch(page,'sheep');jump(page,2);eyes(page,False);direction(page)
    assert not page.locator('#sac-cue-north').is_visible()
    branch(page,'peacecow');jump(page,1);eyes(page,False);direction(page)
    assert not page.locator('#sac-cue-north').is_visible()
    # Full 106 steps inventory through their actual controls in reduced motion.
    for bb,bbdata in branches.items():
      branch(page,bb)
      for i,step in enumerate(bbdata['steps']):
        page.locator(f'button[data-sac-step="{i}"]').dispatch_event('click')
        label='壇北' if bb=='sheep' and i==1 else '壇東' if bb=='bird' and i==2 else None
        direction(page,label);eyes(page,False)
        assert page.locator('#sac-view-toggle').is_disabled()==(not step['known'])
        assert page.locator('#sac-ref').get_attribute('href').endswith('#v-'+str(step['ref']))
    viewport(page,w)
    assert not bad and not errors and not external,(bad,errors,external)
    print('PASS',w,'23/106,48/52/6/22; preference; exact positive/negative direction; viewport')
    context.close()
 # Normal animation: retained cue after arrival and no premature first autoplay advance.
 for w in [1920,390]:
    c=b.new_context(viewport={'width':w,'height':950})
    c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
    page=c.new_page();page.goto(origin+'/offerings.html')
    page.locator('#sac-play').click();page.wait_for_timeout(1500);assert '1／7' in page.locator('#sac-step-title').text_content()
    page.locator('#sac-play').click();page.wait_for_timeout(700);assert '1／7' in page.locator('#sac-step-title').text_content()
    for bb,idx,label,cue in [('sheep',1,'壇北','north'),('bird',2,'壇東','east')]:
      branch(page,bb);jump(page,idx);direction(page,label)
      page.wait_for_function("(cue)=>{let x=document.getElementById('sac-cue-'+cue);return !x.hasAttribute('hidden')&&!x.parentElement.hasAttribute('hidden')&&document.querySelector('#sac-motion-state').textContent.includes('已抵達')}",arg=cue,timeout=16000)
      page.wait_for_timeout(1800);direction(page,label);assert page.locator('#sac-cue-'+cue).is_visible()
      screen(page,f'{bb}-arrival-third-{w}.png')
      page.locator('#sac-view-toggle').click();eyes(page,True);eye_caption(page,label);direction(page,label)
      page.locator('#sac-view-toggle').click();eyes(page,False)
    print('NORMAL ARRIVAL PASS',w)
    c.close()
 b.close()
server.shutdown()
