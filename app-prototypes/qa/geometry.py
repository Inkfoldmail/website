from audit import *
from pathlib import Path
import shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--disable-gpu"])
 p=setup(b)
 e=[]
 p.on('pageerror',lambda exc:e.append(str(exc)))
 p.emulate_media(reduced_motion='reduce')
 p.evaluate("""async()=>{window.allpics=await Promise.all(Object.entries(resources).filter(([k])=>!k.endsWith('.mp4')).map(async ([k,v])=>{const i=new Image();i.src=v;await i.decode();return i}))}""")
 batch="""([os,night,states])=>{
 const draw=##DRAW##, inspect=##CHECK##
 const out={}
 for (let [name,cmds] of Object.entries(states)){
  draw([os,night,name,cmds])
  out[name]=inspect().bugs.filter(err=>err[1]!=='broken')
  if([...document.querySelectorAll('svg')].some(el=>el.textContent==='undefined'))out[name].push(['undefined','icon'])
 }
 return out
 }""".replace('##DRAW##',javascript).replace('##CHECK##',inspect)
 result={}
 for os,(w,h) in {**screens,'tiny':(320,605),'compact':(890,740),'short':(1090,690)}.items():
  p.set_viewport_size(dict(width=w,height=h))
  for night in [False,True]:
   hand=w<800
   cases={k:v for k,v in states.items() if k not in ('send','incoming','compose-ai') and not (not hand and k in ('letter','person')  or k=='drawer' and w>=1090 or k=='more-folders' and w<1090)}
   name=os+('-dark' if night else '-light')
   data=p.evaluate(batch,[os if os in screens else 'web',night,cases])
   result[name]=data
   print(name,len(data),len([i for i in data.values() if i]),e[:2],flush=True)
   (root/'geometry.json').write_text(json.dumps(result))
   assert not e,e
 b.close()
