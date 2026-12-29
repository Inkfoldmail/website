from component import *
import json,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import build
_,scenes=build.catalog()
scenes={k:v for k,v in scenes.items() if any('office:' in i for i in v)}
js="""async ([os,night,cases])=>{
 const preview=PREVIEW
 const issues={}
 const r=Hub.root
 for(const [name,steps] of Object.entries(cases)){
  const dlg=r.querySelector('dialog')
  if(dlg.open)dlg.close()
  if(Hub.shown())Hub.switchTo(1)
  await preview(name,os,night,steps)
  const scope=dlg.open?dlg:r
  const bugs=[]
  for (const e of scope.querySelectorAll('.row,.hero,.card,.heading,.actions,.top,.detail,.nav,.choice,header,footer,select,input,button,.grid,.legend,.stats')){
   if(e.clientWidth&&e.scrollWidth-e.clientWidth>3)bugs.push([e.className||e.tagName,e.scrollWidth-e.clientWidth])
   if(e.textContent.includes('undefined'))bugs.push(['undefined'])
  }
  if(!Hub.shown())bugs.push(['missing'])
  if(dlg.open){
   const rect=dlg.getBoundingClientRect()
   if(rect.bottom>innerHeight+2||rect.right>innerWidth+2)bugs.push(['dialog'])
  }
  if(bugs.length)issues[name]=bugs
 }
 return issues
}""".replace('PREVIEW','('+Path('review.js').read_text()+')')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu'])
 for os,w,h in [('web',1440,920),('ios',390,844),('android',412,915),('macos',1440,900),('windows',1366,768),('linux',1280,800),('web',320,568),('web',810,764)]:
  for night in [False,True]:
   p=b.new_page(offline=True,viewport=dict(width=w,height=h),reduced_motion='reduce')
   errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   mount(p)
   data=p.evaluate(js,[os,night,{k:v for k,v in scenes.items() if k not in ['timeout','approval','pending','accept']}])
   print(os,w,night,len(scenes)-4,data,errors,flush=True)
   p.close()
   assert not errors,errors
 b.close()
