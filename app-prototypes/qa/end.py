from component import *
import shutil
screens={'web':(1440,920),'ios':(390,844),'android':(412,915),'macos':(1440,900),'windows':(1366,768),'linux':(1280,800)}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-gpu'])
 p=b.new_page(offline=True)
 err=[]
 p.on('pageerror',lambda e:(err.append(str(e)),print('ERROR',str(e),flush=True)))
 mount(p)
 p.emulate_media(reduced_motion="reduce")
 for os,(w,h) in screens.items():
  p.set_viewport_size({'width':w,'height':h})
  for dark in (False,True):
   print(p.evaluate(Path(__file__).with_name("end.js").read_text(),[os,dark]),flush=True)
   assert not err,err
 b.close()
