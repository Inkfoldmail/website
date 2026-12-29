import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"qa"))
from component import *
screens={'web':(1440,920),'ios':(390,844),'android':(412,915),'macos':(1440,900),'windows':(1366,768),'linux':(1280,800)}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('shutil').which('chromium'),headless=True,args=['--disable-gpu'])
 p=b.new_page(offline=True)
 mount(p)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.emulate_media(reduced_motion='reduce')
 for os,(w,h) in screens.items():
  p.set_viewport_size({'width':w,'height':h})
  for night in [False,True]:
   print(p.evaluate(Path(__file__).with_name("flows.js").read_text(),[os,night]),flush=True)
   assert not errors,errors
 b.close()
