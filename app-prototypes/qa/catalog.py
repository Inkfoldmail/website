from component import *
import json,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import build
_,scenes=build.catalog()
# Each real review scene starts a new document. Restore fixtures between
# geometry probes here so that async overlays can be examined in batches.
js="""async ([os,night,cases])=>{
 const preview=PREVIEW
 const r=Hub.root
 const issues={}
 for (const [name,steps] of Object.entries(cases)){
   try{
    if(delivery)finishDelivery()
    if(Hub.shown())Hub.switchTo(1)
    close()
    candidate=activeUser
    alerts=structuredClone(cleanAlerts);mail=structuredClone(cleanMail);events=structuredClone(cleanEvents)
    accounts=structuredClone(cleanAccounts);account='all';rules=[];opened.clear()
    day=today;monthView=false;handwriting=false;dense=false;large=false;foldersOpen=false;motionOn=true
    platform=os;dark=night;view='mail';go('mail');render()
    await preview(name,os,night,steps)
    const pop=Hub.shown()?r.querySelector('dialog[open]')||r:document.querySelector('.gate,.dialog,.journey')||document.querySelector('#app')
    let bugs=[]
    if(!pop||(pop.textContent||'').trim()==='')bugs.push('empty')
    if(name==='month'&&mobile&&!document.querySelector('.phoneMonth'))bugs.push('no month view')
    if(name==='sealed'&&!document.querySelector('[data-do="unseal"]'))bugs.push(['no sealed message',modal,folder,notice.textContent,account,current()?.subject])
    if(name==='opened'&&!document.querySelector('[data-do="relock"]'))bugs.push('no open message')
    if(name==='accept'&&!r.querySelector('dialog [name=device]'))bugs.push('activation')
    if(name==='timeout'&&!r.querySelector('dialog')?.innerText.includes('timed out'))bugs.push('timeout')
    if(name==='approval'&&!r.querySelector('dialog [data-act^="reject:"]'))bugs.push('approval')
    if(name==='pending'&&!r.querySelector('dialog [data-act^="join:"]'))bugs.push('invite state')
    for(const el of pop.querySelectorAll('.top,.row,.card,.hero,.nav,.legend,.actions,.replies,.listhead,.utilities,.quickfilters,.choice,.dialoghead,.foot,.results,.mini,.gateBox,.authBody,.calendar,.letter,.agenda,.result,.detail,header,footer,.actions,button')){
      if(el.clientWidth&&el.scrollWidth>el.clientWidth+3)bugs.push([el.className,el.scrollWidth-el.clientWidth])
    }
    if(bugs.length)issues[name]=bugs
   }catch(e){issues[name]=String(e)}
 }
 return issues
}""".replace('PREVIEW','('+Path('review.js').read_text()+')')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu'])
 for os,w,h,night in [('web',1440,920,False),('ios',390,844,True)]:
  p=b.new_page(offline=True,viewport=dict(width=w,height=h))
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  mount(p)
  p.add_style_tag(content='*{animation:none!important;transition:none!important}')
  group={k:scenes[k] for k in scenes if k not in ('ready','pending','buffering','sealed','opened')}
  data=p.evaluate(js,[os,night,group])
  print(os,w,night,len(group),data,errors,flush=True)
  p.close()
  for keys in [('pending','buffering'),('sealed','opened','ready')]:
   p=b.new_page(offline=True,viewport=dict(width=w,height=h))
   mount(p)
   group={k:scenes[k] for k in keys}
   print(os,len(group),p.evaluate(js,[os,night,group]),flush=True)
   p.close()
 b.close()
