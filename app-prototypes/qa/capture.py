"""Capture missing review states in Chromium. Use filmstills.py for timed courier shots."""
import sys,shutil
from component import *
sys.path.insert(0,str(base))
import build
dest=base/'screenshots/current'
dest.mkdir(exist_ok=True,parents=True)
_,states=build.catalog()
scenario="""async ([os,name,night,steps])=>{
 if(delivery)finishDelivery()
 if(Hub.shown())Hub.switchTo(1)
 close();mail=structuredClone(cleanMail);events=structuredClone(cleanEvents)
 accounts=structuredClone(cleanAccounts);alerts=structuredClone(cleanAlerts)
 account='all';candidate=activeUser;rules=[];opened.clear();day=today;monthView=false
 dense=false;handwriting=false;large=false;foldersOpen=false;lastListScroll=0
 const start=PREVIEW
 await start(name,os,night,steps)
 const root=Hub.shown()?Hub.root:document
 await Promise.all([...root.querySelectorAll('img')].map(i=>i.decode()))
 if(root.querySelector('.timeline'))root.querySelector('.timeline').scrollTop=581
}""".replace('PREVIEW','('+ (base/'review.js').read_text()+')')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-gpu'])
 for theme in ['light','dark']:
  for group in [set(states)-{'pending','ready','buffering','sealed','opened','send','incoming'}, {'pending','buffering'}, {'ready','sealed','opened'}]:
   missing=[k for k in states if k in group and not (dest/f'{theme}-{k}.jpg').exists()]
   if not missing:continue
   p=b.new_page(offline=True)
   errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   mount(p)
   p.add_style_tag(content='*{animation:none!important;transition:none!important}')
   for k in missing:
    phone=k in ('letter','person','drawer')
    p.set_viewport_size(dict(width=390,height=844) if phone else dict(width=1440,height=920))
    p.evaluate(scenario,['ios' if phone else 'web',k,theme=='dark',states[k]])
    p.wait_for_timeout(1900 if k=='compose-ai' else 85)
    assert not errors,(k,errors)
    p.screenshot(path=dest/f'{theme}-{k}.jpg',quality=86)
    print(theme,k,flush=True)
   p.close()
 b.close()
