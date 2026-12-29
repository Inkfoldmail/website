from audit import *
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--disable-gpu'])
 p=setup(b)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def snap(key):
  p.evaluate("async()=>await Promise.all(Array.from(document.images, i=>i.decode().catch(()=>null)))")
  data=p.evaluate(inspect)
  shot=p.cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':91,'optimizeForSpeed':True})
  (root/(key+'.jpg')).write_bytes(base64.b64decode(shot["data"]))
  with (root/'metrics.jsonl').open('a') as log:log.write(json.dumps([key,data])+'\n')
 for os,(w,h) in screens.items():
  p.set_viewport_size({'width':w,'height':h})
  for night in [False,True]:
   prefix=os+('-dark-' if night else '-light-')
   p.evaluate(javascript,[os,night,'settings',['settings']]);snap(prefix+'settings')
   p.evaluate('async()=>await aiPreferences()');snap(prefix+'ori-model')
   p.evaluate("""async()=>{
    motionOn=false
    action('secureCompose')
    const f=document.getElementById('composeForm')
    f.elements.subject.value='The weekend itinerary'
    f.elements.body.value='Let’s meet by the river at 10 AM. I’ll bring the train tickets and a map of Kyoto.'
    await sealMessage(f)
    action('useAccount:work')
    const m=listMail().find(m=>m.sealed)
    if(!m)throw Error('No sealed letter')
    action('read:'+m.id)
   }""")
   snap(prefix+'sealed')
   p.evaluate('async()=>await openSealed(current())')
   snap(prefix+'opened')
   p.evaluate("""()=>{
    action('view:calendar')
    storeEvent({day:today,title:'Studio review',label:1,start:'14:00',duration:30,who:1},{repeat:'week',count:5})
    action('event:'+events.at(-1).id);action('deleteEvent')
   }""")
   snap(prefix+'series')
   print(prefix,'checked',flush=True)
   assert not errors,errors
 b.close()
