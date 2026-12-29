from audit import *
# Pause the browser clock at the point of pickup and arrival for comparable stills.
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--disable-gpu','--disable-dev-shm-usage'])
 page=setup(b)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.clock.install(time=1700000000)
 page.clock.pause_at(1700000030)
 for os,(w,h) in screens.items():
  page.set_viewport_size({'width':w,'height':h})
  for theme in ('light','dark'):
   for name,ms in [('send',2860),('incoming',1920)]:
    key=f'{os}-{theme}-{name}'
    page.evaluate(javascript,[os,theme=='dark',name,states[name]])
    page.evaluate("async()=>await Promise.all(['letter.webp','tsuru.webp',dark?'moonlight.webp':'lake.webp'].map(f=>{const i=new Image();i.src=asset(f);return i.decode()}))")
    page.clock.run_for(80)
    page.clock.fast_forward(ms-64)
    assert not errors,(key,errors)
    assert page.evaluate("()=>document.querySelector('.journey canvas').getContext('2d').getImageData(0,0,1,1).data[3]===255"),key
    page.screenshot(path=root/(key+'.jpg'),quality=92,timeout=30000)
    print(key,flush=True)
 b.close()
