"""Real Chromium browser verification. Run from project root after installing Playwright.
The expected keyframe data is a separate, explicit reference, not derived from code under test.
"""
import hashlib, json, pathlib, os, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright, expect
root=pathlib.Path(__file__).resolve().parent.parent
expected=json.loads((root/'inputs/keyframe-expected.json').read_text())
out=pathlib.Path(os.environ.get('QA_OUT',root/'evidence/browser'))
out.mkdir(parents=True,exist_ok=True)
port=8765
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(root/'reference')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
url=f'http://127.0.0.1:{port}/'
results=[]
frames=[]
def check(label,condition=True):
    assert condition,label
    results.append(label)
    print('PASS:',label,flush=True)
def ready(page):
    page.goto(url)
    expect(page.locator('#stage')).to_have_attribute('data-ready','true')
def seek(page,value):
    page.locator('#progress').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}',value)
    expect(page.locator('#stage')).to_have_attribute('data-busy','false')
def state(page):
    return page.locator('#stage').evaluate('(e)=>({...e.dataset})')
def settled(page,route,p):
    expect(page.locator('#stage')).to_have_attribute('data-busy','false',timeout=6000)
    expect(page.locator('#stage')).to_have_attribute('data-route',str(route))
    expect(page.locator('#stage')).to_have_attribute('data-progress',f'{p:.4f}')
def frame(page,mode,ms):
    seek(page,ms//10)
    stage=page.locator('#stage')
    # Wait for the image/fonts and a paint before capturing; do not fast-forward
    # Web Animations with Playwright's animations='disabled' option.
    page.locator('#cover-image').evaluate('e=>e.decode()')
    page.evaluate('async()=>{await document.fonts.ready; await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}')
    def snapshot():
        return stage.evaluate('''e=>({mode:e.dataset.mode,progress:Number(e.dataset.progress),
            busy:e.dataset.busy, viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,
            transforms:Object.fromEntries(['back','front','detail'].map(id=>{
                const m=new DOMMatrix(getComputedStyle(document.getElementById(id)).transform);
                return [id,[m.e,m.f,Math.atan2(m.b,m.a)*180/Math.PI]];
            }))})''')
    def verify(s,phase):
        check(f'{mode} frame {ms} {phase}: correct mode, progress and idle state',
              s['mode']==mode and abs(s['progress']-ms/1000)<.0001 and s['busy']=='false')
        for key,ref in expected[mode][str(ms)].items():
            actual=s['transforms'][key]
            check(f'{mode} {ms} {key} {phase}: within 3 logical px and 0.5 degrees',
                  abs(actual[0]-ref[0])<=3 and abs(actual[1]-ref[1])<=3 and abs(actual[2]-ref[2])<=.5)
    before=snapshot(); verify(before,'before capture')
    shot=stage.screenshot(path=str(out/f'{mode}-{ms:04}.png'),animations='allow')
    after=snapshot(); verify(after,'after capture')
    check(f'{mode} frame {ms} remains unchanged during capture',before==after)
    frames.append({'mode':mode,'ms':ms,'file':f'{mode}-{ms:04}.png',
                   'sha256':hashlib.sha256(shot).hexdigest(),'before':before,'after':after})
def no_overflow(page):
    return page.evaluate('document.documentElement.scrollWidth <= innerWidth')
try:
    for _ in range(40):
        try:
            with urllib.request.urlopen(url,timeout=1) as r:
                if r.status==200:break
        except Exception:time.sleep(.1)
    else:raise RuntimeError('Local HTTP server not ready')
    with sync_playwright() as pw:
        launch={'headless':True}
        if os.environ.get('CHROMIUM_EXECUTABLE'):launch['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
        browser=pw.chromium.launch(**launch)
        print('Browser version:',browser.version,flush=True)
        for mode,width,height in [('desktop',1024,900),('mobile',390,844)]:
            page=browser.new_page(viewport={'width':width,'height':height})
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            ready(page)
            check(mode+' initial page has no horizontal overflow',no_overflow(page))
            slider=page.locator("#progress")
            album=page.locator(".album")
            sb=slider.bounding_box(); ab=album.bounding_box()
            check(mode+" scrub control fully inside visible album width",
                  sb is not None and ab is not None and sb["width"]>=75 and
                  sb["x"]>=ab["x"] and sb["x"]+sb["width"]<=ab["x"]+ab["width"] and
                  sb["x"]+sb["width"]<=width)
            slider.scroll_into_view_if_needed()
            slider.focus()
            slider.press("End");settled(page,0,1)
            slider.press("Home");settled(page,0,0)
            check(mode+" visible scrub responds to real keyboard input")
            for ms in (0,400,1000):frame(page,mode,ms)
            check(mode+' three keyframe captures are distinct',
                  len({f['sha256'] for f in frames if f['mode']==mode})==3)
            check(mode+' open caption not clipped',page.locator('#detail-content').evaluate('e=>e.scrollHeight<=e.clientHeight+2'))
            check(mode+' cover image loaded',page.locator('#cover-image').evaluate('e=>e.complete&&e.naturalWidth>0'))
            page.screenshot(path=str(out/f'{mode}-full-open.png'),full_page=True,animations='allow')
            seek(page,0)
            page.get_by_role('button',name='Open album').click()
            page.wait_for_function("Number(document.querySelector('#stage').dataset.progress)>.15")
            p1=float(state(page)['progress'])
            check(mode+' enabled motion reaches intermediate position',0<p1<1)
            settled(page,0,1)
            page.get_by_role('button',name='Close album').click()
            page.wait_for_function("Number(document.querySelector('#stage').dataset.progress)<.95")
            check(mode+' reverse motion changes progress',float(state(page)['progress'])<1)
            settled(page,0,0)
            page.get_by_role('button',name='Open album').click()
            page.wait_for_function("Number(document.querySelector('#stage').dataset.progress)>.15")
            seek(page,40)
            page.wait_for_timeout(180)
            check(mode+' scrub cancels running animation',abs(float(state(page)['progress'])-.4)<.001)
            page.get_by_role('button',name='Open album').click()
            settled(page,0,1)
            # Three swift route requests; last target must win, no stale completion.
            page.get_by_role('button',name='Next route').click()
            page.get_by_role('button',name='Next route').click()
            page.get_by_role('button',name='Previous route').click()
            settled(page,1,1)
            expect(page.locator('#cover-title')).to_have_text('Between the pines')
            expect(page.locator('#detail-title')).to_have_text('Between the pines')
            check(mode+' rapid navigation final route correct')
            page.locator('#toggle').focus()
            page.keyboard.press('ArrowRight');settled(page,2,1)
            page.keyboard.press('Escape');settled(page,2,0)
            check(mode+' keyboard route and close')
            page.locator('#reduce').check()
            page.get_by_role('button',name='Open album').click()
            settled(page,2,1)
            check(mode+' explicit reduced motion reaches same open state')
            page.get_by_role('button',name='Reset album').click();settled(page,0,0)
            check(mode+' reset returns route 1 and closed')
            check(mode+' no JS uncaught errors',not errors)
            page.close()
        page=browser.new_page(viewport={'width':1024,'height':900},reduced_motion='reduce')
        ready(page);page.get_by_role('button',name='Open album').click();settled(page,0,1)
        check('system prefers-reduced-motion same open final state')
        page.close();browser.close()
    (out/'results.json').write_text(json.dumps({'status':'pass','checks':results,'frames':frames},indent=2)+'\n')
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill()
