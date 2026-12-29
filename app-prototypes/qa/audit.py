from component import *
import base64,os,sys,json,time,collections
root=Path(sys.argv[1]);root.mkdir(exist_ok=True)
screens={'web':(1440,920),'ios':(390,844),'android':(412,915),'macos':(1440,900),'windows':(1366,768),'linux':(1280,800)}
more={'tiny':(320,568),'short':(375,630),'tablet':(800,700),'compact':(980,750),'wide':(1920,1080),'split':(1090,720),'phoneview':(1280,790),'landscape':(768,360)}
states={'inbox':[], 'letter':['read:0'], 'reply':['read:0','reply'], 'compose':['compose'], 'attachments':['compose','copies','schedule'], 'calendar':['view:calendar'],'month':['view:calendar','calendarView'],'event':['view:calendar','event:0'], 'contacts':['view:contacts'],'person':['view:contacts','contact:0'],'contact-edit':['view:contacts','contact:1','editContact'],'ori':['read:0','ai'],'settings':['settings'],'empty':['folder:L3'],'quiet-day':['view:calendar','day:2026-04-12'],'drawer':['drawer'],'more-folders':['folders'],'tools':['filters'],'bulk':['beginBatch','toggle:0'],'search':['findTools'],'actions':['read:0','more'],'snooze':['read:0','snooze'],'draft':['folder:Drafts','read:13'],'sent':['folder:Sent','read:12'],'archive':['folder:Archive'],'starred':['folder:Starred'],'unread':['filter:unread'],'trash':['folder:Trash'],'add-label':['addLabel'],'friends':['companions'],'platforms':['platforms'],'blocked':['blocks'],'new-event':['view:calendar','newEvent'],'new-contact':['view:contacts','newContact'],'favorites':['view:contacts','group:fav'],'meeting':['read:0','suggest'],'photo':['read:0','photo'],'compose-ai':['read:0','ai','summary'],'thinking':['read:0','ai','summary'],'incoming':['receive'],'send':['read:0','reply'],'handwriting':['handwriting','read:0'],'large':['size','read:0'],'dense':['density'],'no-results':[],'forward':['read:0','forward'],'ai-calendar':['view:calendar','ai'],'ai-contact':['view:contacts','contact:0','ai'],'spam':['folder:Spam'],'scheduled':['folder:Scheduled'],'snoozed':['folder:Snoozed'],'edit-draft':['folder:Drafts','read:13','editDraft']}
extra={'accounts':['accounts'],'studio':['useAccount:work'],'add-account':['addAccount'],'rule':['rule'],'rules':['rules'],'signature':['signature'],'formatting':['compose'],'security':['privacyLab'],'secure-compose':['secureCompose'],'recurrence':['view:calendar','newEvent'],'invitation':['read:3'],'rsvp':['read:3','rsvp:Yes'],'transfer':['contactData'],'alerts':['alerts'],'notification':['demoPush'],'devices':['devices'],'install':['install'],'ori-find':['oriFind'],'ori-results':[],'ori-recap':[]}
states.update(extra)
access={'login':['login'],'registration':['register'],'recovery':['auth:recover'],'reset':['auth:reset'],'verify':['auth:verify'],'verify-mail':['auth:confirm'],'setup':['auth:setup'],'protocols':['auth:review'],'ready':['auth:ready'],'security-center':['securityCenter'],'server':['serverPanel'],'server-status':['serverStatus'],'two-step':['secondFactor'],'sessions':['sessions'],'token':['addToken'],'mail-security':['read:0','mailTrust'],'outgoing-security':['read:12','mailTrust']}
states.update(access)
states.update({"profile":["profile"],"demo-users":["personas"],"paper-moments":["tour"],"seasons":["tourSeasons"],"autumn":["postcard:2"],"summer":["postcard:1"],"dusk":["postcard:3"],"night":["postcard:4"]})
refresh=['accounts','settings','inbox','letter','handwriting','large','dense','draft','sent','archive','starred','unread','trash','studio','invitation','rsvp','bulk','more-folders']
javascript="""([os,night,name,cmds])=>{
 if(delivery)finishDelivery()
 close();mail=structuredClone(window.cleanMail);events=structuredClone(window.cleanEvents);account='all';accounts=structuredClone(window.cleanAccounts);alerts=structuredClone(window.cleanAlerts);rules=[];serial=100;opened.clear();received=0;clearTimeout(timer);notice.innerHTML='';undo=null
 platform=os;dark=night;dense=false;handwriting=false;large=false;foldersOpen=false;selectedSet=null
 contact=0;day=today;monthView=false;keptUnread=null;lastListScroll=0
 go('mail');if(name==='no-results'){query='zzztest';selected=undefined}
 render()
 candidate=activeUser
 if(['ready','verify-mail'].includes(name))candidate={name:'Alex Lee',local:'alex',otp:true}
 for(const cmd of cmds) action(cmd)

 if(['ori-results','ori-recap'].includes(name)){
  const q=searchExamples[0]
  oriFinder(q,oriRank(q))
  if(name==='ori-recap')localSummary()
 }
 if(name==='rule'||name==='rules'){
   if(name==='rules')action('rule')
   const f=$('#ruleForm')
   f.elements.name.value='Travel plans';f.elements.match.value='Hana';f.elements.effect.value='L2'
   if(name==='rules')f.requestSubmit()
 }
 if(name==='recurrence'){
  const f=$('#eventForm')
  f.elements.title.value='Design catch-up';f.elements.who.value='1';f.elements.who.dispatchEvent(new Event('change',{bubbles:true}));f.elements.invite.checked=true;f.elements.repeat.value='week';f.elements.repeat.dispatchEvent(new Event('change',{bubbles:true}))
 }
 if(name==='formatting'){
  const f=$('#composeForm')
  f.elements.to.value='hana@inkfold.example';f.elements.subject.value='Our Kyoto weekend'
  f.elements.body.value='Hi Hana,\\n\\n**Friday at 2 PM** works for me. Let’s make time for *Nishiki Market* and a walk by the river.\\n\\nWarmly,\\nJamie';action('format:preview')
 }
 if(name==='send'){
  document.querySelector('[name=body]').value='Thanks, Hana! Friday works for me.'
  document.querySelector('#composeForm').requestSubmit()
 }
 if(name==='compose-ai')respond('Summarize this message')
 for(const el of document.querySelectorAll('.mails,.people,.dialog,.letter'))el.scrollTop=0
 if(document.querySelector('.timeline')) document.querySelector('.timeline').scrollTop=581
 return document.body.className
}"""
inspect="""()=>{
 const $=s=>document.querySelector(s), bugs=[]
 const scope=$('.gate')||$('#panel .dialog')||$('.journey')||$('#app')
 function id(el){return (el.dataset.do || el.className || el.tagName).toString().slice(0,50)}
 const bounds=$('#device').getBoundingClientRect()
 for(let el of [scope,...scope.querySelectorAll('button,.authBody,.gateBox,.endpoint,.username,.protocol,.securityRow,.callout,.formats,.matches,.editor,.result,.invitation,.flag,.brand,.actions,header,nav,aside,main,.inbox,.reader,.listhead,.quickfilters,.batch,.utilities,.scroll,.sender,.rail,.railtitle,.replies,.agenda,.tag,.event,.mini,.chat,.foot,.pair,.days,.dialoghead,.switcher,.suggest,.message,.headline,.form,label,form,.identity,.agendaevent,.row,.contactline,.option,.info,.extras,.flightFoot,.thinking,.monthdays,.timeline,.cover,.land,.status,.titlebar,.slot,.writer')]){
  const r=el.getBoundingClientRect()
  if(!r.width||!r.height)continue
  if(r.left<bounds.left-1||r.right>bounds.right+1)bugs.push([id(el),'outside',Math.round(r.left),Math.round(r.right-bounds.right)])
  if(el.scrollWidth>el.clientWidth+2)bugs.push([id(el),'overflow',el.scrollWidth-el.clientWidth])
  if(el.matches('button')&&el.scrollHeight>el.clientHeight+3)bugs.push([id(el),'clip-y',el.scrollHeight-el.clientHeight])
  if(el.matches('.foot,.replies')&&(r.bottom>bounds.bottom+1||r.top<bounds.top-1))bugs.push([id(el),'action-outside'])
  if(el.matches('.scroll')&&r.height<110)bugs.push([id(el),'short',Math.round(r.height)])
  if(el.matches('.event strong,.event')&&el.querySelector('strong')?.scrollWidth>el.querySelector('strong')?.clientWidth+1)bugs.push([id(el),'title',el.querySelector('strong').scrollWidth-el.querySelector('strong').clientWidth])
 }
 for(const el of scope.querySelectorAll('header,nav,.listhead,.utilities,.foot,.batch,.quickfilters,.replies,.actions,.menu,.extras,.flightFoot,.suggest')){
  const rects=[...el.children].map(x=>x.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0)
  for(let i=0;i+1<rects.length;i++){
   let a=rects[i],b=rects[i+1]
   const overlap=Math.min(a.right,b.right)-Math.max(a.left,b.left)
   if(overlap>2&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+2)bugs.push([id(el),'overlap',Math.round(overlap)])
  }
 }
 for(let el of scope.querySelectorAll('img'))if(!el.naturalWidth&&!el.hidden)bugs.push([id(el),'broken'])
 const metrics={}
 for(const sel of ['.dialog','.letter','.fields','.rail','.people','.mails','.agenda','.land','.timeline','.chat']){
  const el=scope.matches(sel)?scope:scope.querySelector(sel)
  if(el)metrics[sel]=[el.clientHeight,el.scrollHeight]
 }
 return {bugs,metrics}
}"""
def setup(browser):
 page=browser.new_context(viewport={'width':1440,'height':920},offline=True).new_page()
 page.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:150],flush=True))
 page.set_default_timeout(60000)
 mount(page)
 page.cdp=page.context.new_cdp_session(page)
 page.add_style_tag(content='*{animation:none!important;transition:none!important}')
 return page
def scan(page,device,viewport,theme,selected=states,capture=True):
 os={'phoneview':'ios'}.get(device,device if device in screens else 'web')
 page.set_viewport_size({'width':viewport[0],'height':viewport[1]})
 hand=os in ('ios','android') or viewport[0]<800
 for name in selected:
  if name in ('send','incoming'):continue
  if (not hand and name in ['letter','person']) or (hand and name=='month'):continue
  if name=='more-folders' and not hand and viewport[0]<1090:continue
  if name=='drawer' and not hand and viewport[0]>=1090:continue
  cmds=states[name]
  if name=='compose-ai':cmds=['read:0','ai']
  key=device+'-'+theme+'-'+name
  page.evaluate(javascript,[os,theme=='dark',name,cmds])
  page.wait_for_timeout({'thinking':470,'compose-ai':1880,'incoming':1050,'send':2500}.get(name,24 if capture else 20))
  page.evaluate("async()=>await Promise.all(Array.from(document.images, i=>i.decode().catch(()=>null)))")
  data=page.evaluate(inspect)
  if capture:
    b=page.cdp.send("Page.captureScreenshot",{"format":"jpeg","quality":85,"optimizeForSpeed":True})
    (root/(key+'.jpg')).write_bytes(base64.b64decode(b["data"]))
  with (root/'metrics.jsonl').open('a') as log:log.write(json.dumps([key,data])+'\n')
 print(device,theme,'finished',flush=True)
if __name__=='__main__':
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--disable-gpu','--disable-dev-shm-usage'])
  page=setup(browser)
  keys=sys.argv[2:]
  for k in keys:
   a,b=k.split(':')
   names=states if b=='all' else extra if b=='new' else list(access)+refresh if b=='access' else b.split(',')
   for theme in ('light','dark'):
    scan(page,a,(screens|more)[a],theme,names,True)
  browser.close()
