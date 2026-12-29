
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const asset=f=>'assets/'+f
const ic=(name,n=19)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`
const btn=(action,html,cls='',tip='')=>`<button type="button" data-do="${action}" class="${cls}" ${tip?`aria-label="${esc(tip)}" title="${esc(tip)}"`:''}>${html}</button>`
const tool=(action,icon,title,cls='')=>btn(action,ic(icon),`tool ${cls}`,title)
const ori=()=>`<img class="ori" src="${asset(matchMedia('(prefers-reduced-motion: reduce)').matches?'still.svg':'ori.svg')}" alt="Ori">`
const brand=()=>`<div class="brand">${ori()}<span>Inkfoldmail</span></div>`
const platforms={web:'Web',ios:'iOS',android:'Android',macos:'macOS',windows:'Windows',linux:'Linux'}
const modules={mail:['Mail','mail'],calendar:['Calendar','calendar-days'],contacts:['Contacts','book-user']}
const boxes={Inbox:'inbox',Starred:'star',Sent:'send',Drafts:'file-text',Archive:'archive',Trash:'trash-2'}
const colors=['#9278df','#f0a255','#34ae91','#da7895','#6587dc']
let labels=['Personal','Work','Travel','Keepsakes']
let people=['Hana Mori','Leo Bennett','Amara Brooks','Sofia Reyes','Arjun Patel','Claire Wilson','Noah Ellis','Miles Cole','Ken Ito','Jamie Rivera','Lucy Walsh','David Park'].map((name,id)=>({name,id,email:name.toLowerCase().replace(' ','.')+'@example.com',role:['Photographer','Product designer','Creative director','Illustrator','Engineer','Writer','Architect','Art director','Chef','Designer','Editor','Professor'][id],phone:`+1 (415) 555-01${20+id}`}))
let me=people[9];const person=id=>people.find(p=>p.id===+id)
const avatar=(p,size=40)=>(p.pic??p.id)<12?`<img class="avatar" src="${asset('p'+(p.pic??p.id)+'.webp')}" width="${size}" height="${size}" alt="">`:`<span class="avatar" style="width:${size}px;height:${size}px">${esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</span>`
const today='2026-04-08', friday='2026-04-10'
const date=d=>new Date(d+'T12:00:00'), iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const shift=(d,n)=>{let t=date(d);t.setDate(t.getDate()+n);return iso(t)}
const fmt=(d,opts={weekday:'short',month:'short',day:'numeric'})=>date(d).toLocaleDateString('en-US',opts)
const time=t=>`${Number(t.slice(0,2))%12||12}:${t.slice(3,5)} ${+t.slice(0,2)>11?'PM':'AM'}`
let mail=[
[0,'A weekend in Kyoto','I found the perfect little place for our weekend in Kyoto! The cherry blossoms should be in full bloom while we’re there. Look at this view along the river.', '10:42 AM',2,false,false,'Are you free on Friday at 2 PM to plan the trip? I’d love to pick a few spots together.'],
[1,'Design review notes','Great session today! I put together a few notes on the new onboarding flow. Let’s keep the shorter intro and give the illustrations a little more room.','10:18 AM',1,true,true,'Could you share the updated screens by Thursday?'],
[2,'Coffee this Saturday?','There’s a new little coffee shop on Oak Street with a sunny patio. Want to catch up there this Saturday at 10 AM?','9:56 AM',0,true,false],
[4,'Launch timeline','The revised launch schedule is ready. We’re on track for the beta next week. Could you review the milestones before standup?','9:12 AM',1,true,false],
[3,'Postcards from Lisbon','Thought you’d love these pastel rooftops and little tiled streets. I picked up a few postcards for you at the market today.','8:35 AM',2,false,true],
[6,'Dinner at our place','We’re making fresh pasta on Sunday. Come over around 6 PM and bring your favorite record.','Yesterday',0,true,false],
[10,'Spring reading list','Here are the books we talked about at lunch. I’d start with the short stories and save the novel for your trip.','Yesterday',0,false,false],
[7,'Studio plans','The updated studio plans are ready. I’d love to hear what you think about the layout before we meet.','Yesterday',1,false,true],
[8,'Kyoto food guide','Make time to wander through Nishiki Market. The tea shop at the east end is worth a visit.','Apr 6',2,true,false],
[5,'Garden updates','The tulips are finally out. Come by for tea when you have a moment.','Apr 5',0,false,false],
[11,'Guest lecture','Thank you for joining the design seminar this year. The students loved your talk.','Apr 4',1,false,false],
[0,'Travel dates','April works for me. Shall we take the train?','Apr 3',2,false,false],
[2,'Re: Studio tour','Thanks for the tour. I loved the new space!','Apr 2',1,false,false],
[3,'Summer plans','Shall we book a few days by the sea?','Apr 1',0,false,false],
[6,'Old address','Please ignore my last note. We’ve moved!','Mar 31',0,false,false]
].map(([who,subject,body,stamp,label,unread,star,extra],id)=>({id,who,subject,body,stamp,label,unread,star,extra,box:['Archive','Sent','Drafts','Trash'][id-11]||'Inbox',out:id===12||id===13}))
let events=[
['Team check-in',0,'09:30',1,1,30],['Lunch with Sofia',0,'12:30',3,0,60],['Portfolio review',0,'15:00',7,1,45],['Design workshop',1,'10:00',2,1,90],['Train tickets',1,'16:30',0,2,30],['Weekly wrap-up',2,'11:00',4,1,30],['Garden walk',3,'15:00',5,0,60],['Yoga',-2,'08:00','',0,60],['Studio visit',-1,'11:00',7,1,60],['Team check-in',5,'09:30',1,1,30],['Kyoto weekend',9,'10:00',0,2,90]
].map(([title,offset,start,who,label,duration],id)=>({id,title,day:shift(today,offset),start,who,label,duration}))
const plans={0:['Kyoto planning call',friday,'14:00'],2:['Coffee on Oak Street','2026-04-11','10:00'],5:['Pasta night','2026-04-12','18:00']}
let serial=100
prepareMailbox()
const params=new URLSearchParams(location.search)
let platform=Object.hasOwn(platforms,params.get('platform'))?params.get('platform'):'web'
let view=Object.hasOwn(modules,params.get('view'))?params.get('view'):'mail'
let onlyStarred=false,keptUnread=null,handwriting=false
let lastListScroll=0,lastFocus=null,dense=false
let folder='Inbox', selected=0, contact=0, day=today, mobile=false, narrow=false, detail=false, query='', onlyUnread=false, dark=false, modal='', monthView=false, large=false, undo=null, timer, composeData, eventData, conversation=[]
const app=$('#app'),panel=$('#panel'),notice=$('#notice')

// Personal stationery shared by phone, desktop and web.
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const friends={mochi:'Mochi',pip:'Pip',maple:'Maple',luna:'Luna'}
let friend='mochi',thinkingTimer
try{const saved=localStorage.getItem('inkfold.companion');if(Object.hasOwn(friends,saved))friend=saved}catch{}
const paper=(key,desc='')=>`<img class="cutout ${key}" src="${asset(key+'.webp')}" alt="${esc(desc)}">`
const scene=(key,description='')=>{
 const still=asset(key+'.webp')
 return reduced()?`<img class="watercolour" src="${still}" alt="${esc(description)}">`:`<video class="watercolour" muted playsinline autoplay loop disablepictureinpicture poster="${still}" src="${asset(key+'.mp4')}" aria-label="${esc(description)}"></video>`
}
function chooseFriend(){
 show('Your paper friend',`<p class="invitation">Who would you like to keep you company, ${esc(me.name.split(' ')[0])}?</p><div class="friends">${Object.entries(friends).map(([key,name])=>btn('pick:'+key,paper(reduced()?key:'portrait-'+key)+`<span>${name}${key===friend?ic('check',16):''}</span>`,key===friend?'chosen':'')).join('')}</div>`,'chooser')
}
function illustration(title,text='',key=friend,act='',label=''){
 return `<div class="empty">${narrow&&view==='mail'&&folder==='L3'&&!query&&!onlyUnread?'<div class="little-card">'+scene(dark?'night':'spring','Ori sailing on a paper boat')+'</div>':''}<div class="vignette">${paper(key)}<i>✧</i><i>✦</i></div><h3>${esc(title)}</h3><p>${esc(text)}</p>${act?btn(act,label,'secondary'):''}</div>`
}
function mailPause(){
 if(!query&&!onlyUnread&&folder==='Scheduled')return illustration('Nothing scheduled','Choose Send later when you write a letter.','tsuru','compose','Write a letter')
 if(!query&&!onlyUnread&&folder==='Snoozed')return illustration('No sleeping letters','Choose Snooze from a letter’s menu to bring it back later.','luna')
 if(!query&&!onlyUnread&&folder==='Spam')return illustration('No unwanted mail','Letters from blocked senders will land here.','kura')
 if(query)return illustration('No letters found','Try a name or a different word.','maple','clear','Clear search')
 if(onlyUnread)return illustration('All caught up',`You’ve read every letter here.`,'luna','filter:all','Show all mail')
 if(folder==='L3')return illustration('A place for keepsakes','Open a letter, tap the three dots and choose Keepsakes.','mochi','folder:Inbox','Browse inbox')
 if(folder==='Drafts')return illustration('A fresh page','Starting a letter? Your drafts will be here.','sumi','compose','Write a letter')
 if(folder==='Starred')return illustration('No stars yet','Star a letter to keep it close.','luna','folder:Inbox','Browse inbox')
 if(folder==='Trash')return illustration('All tidied up','There’s nothing in the trash.','kura')
 if(folder==='Archive')return illustration('Room to spare','Archived letters will rest here.','kura')
 if(folder==='Sent')return illustration('Ready for takeoff','Your sent letters will land here.','tsuru','compose','Write a letter')
 return illustration(folder==='Inbox'?'A quiet inbox':'No letters here yet','A little time to write to someone you miss.',friend,'compose','Write a letter')
}
function quietReader(){
 const key=dark?'night':query?'summer':folder==='L3'?'spring':onlyUnread?'dusk':'autumn'
 const caption=view==='contacts'?'For the people who make your day.':query?'Let’s look a little further.':folder==='L3'?'For the letters you’ll read again.':onlyUnread?'The rest of the day is yours.':'A little room to breathe.'
 return `<section class="reader pane quiet"><div class="postcard">${scene(key,'Ori on a quiet afternoon')}<p>${caption}</p></div></section>`
}
function freeDay(){
 return `<div class="rest">${scene(dark?'night':'summer','Ori taking a break')}<h3>Time for yourself</h3><p>Nothing on your calendar ${day===today?'today':'on '+fmt(day)}.</p></div>`
}
function thinking(note,then,preview=false){
 const stage=`<div class="thinking" role="status" aria-live="polite"><div class="pond"><div class="fold">${ori()}</div><div class="inktrail"><i></i><i></i><i></i>${paper('sumi')}</div></div><h3>Ori is thinking…</h3><p>${esc(note)}</p></div>`
 if(modal==='writer'){
   const f=$('#composeForm')
   f.hidden=true;f.insertAdjacentHTML('afterend',stage)
 }else show('Ask Ori',stage,'assistant waiting')
 const pending=panel.querySelector('.thinking')
 thinkingTimer=setTimeout(()=>{
    if(!pending||!panel.contains(pending))return
    pending.remove()
    const f=$('#composeForm')
    if(f)f.hidden=false
    then()
 },reduced()?400:preview?4400:1800)
}



// In-memory delivery queue. The prototype never connects to a mail provider.
let foldersOpen=false, selectedSet=null, delivery=null, received=0, hidePreviews=false, motionOn=true
let blocked=new Set()
const extras={Scheduled:'clock-arrow-up',Snoozed:'alarm-clock',Spam:'shield-alert'}
function timings(ms){
 return new Date(ms).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
}
function localDate(ms){
 let d=new Date(ms)
 return new Date(ms-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
function openBox(box,id){
 if(id!=null&&account!=='all')account=mail.find(x=>x.id===id)?.account||account
 go('mail');folder=box;selected=id??listMail()[0]?.id
 if(Object.hasOwn(extras,box))foldersOpen=true
 render()
 if($('.mails'))$('.mails').scrollTop=0
}
function finishDelivery(cancel=false){
 const d=delivery
 if(!d)return
 delivery=null;close()
 if(cancel&&d.recall)return d.recall()
 d.done()
}
function fly(item,incoming,done,recall){
 if(reduced()||!motionOn||typeof requestAnimationFrame==='undefined'){done();return}
 const p=person(item.who),name=p.name.split(' ')[0]
 const title=incoming?'From '+name:'For '+name
 const note=hidePreviews?'A private letter':(item.body||'').trim().replace(/\s+/g,' ')
 const lines=[hidePreviews?'Inkfoldmail':(item.subject||'A little note').slice(0,32),...note.match(/.{1,26}(?:\s|$)|.{1,26}/g)||[]]
 clearTimeout(timer);undo=null;notice.innerHTML=''
 const token={done,recall}
 delivery=token
 modal='delivery';app.inert=true;$('#chooser').inert=true
 panel.innerHTML=`<div class="shade passage"><div class="journey" role="dialog" aria-modal="true" aria-label="${incoming?'Receiving a letter':'Sending a letter'}">
 <canvas width="960" height="600" aria-label="${incoming?'Tsuru delivers Ori, who unfolds into a letter':'Your letter folds into Ori and Tsuru carries it away'}"></canvas>
 <div class="flightFoot"><div><h2>${incoming?'A letter from '+esc(name):'On its way to '+esc(name)}</h2><small>Inkfoldmail · Demo delivery</small></div>${recall?btn('undoDispatch','Undo send','textlink'):''}${btn('skipDelivery','Skip','secondary')}</div>
 </div></div>`
 const canvas=panel.querySelector('canvas')
 panel.querySelector('button')?.focus({preventScroll:true})
 const finish=()=>{if(delivery===token)finishDelivery()}
 Courier.run(canvas,incoming,{title,lines},finish)
 setTimeout(finish,8500)
}
function thread(m){
 const related=mail.filter(x=>inAccount(x)&&x!==m&&(x.thread??x.id)===(m.thread??m.id)&&!['Trash','Spam','Scheduled','Drafts'].includes(x.box))
 if(!related.length)return ''
 return `<details class="thread"><summary>${ic('messages-square',18)} In this conversation · ${related.length+1} letters ${ic('chevron-down',16)}</summary>${related.map(x=>btn('related:'+x.id,avatar(x.out?me:person(x.who),32)+`<span>${esc(x.out?'You':person(x.who).name)}<small>${esc(hidePreviews?'Private letter':x.body)}</small></span>`,'threadRow')).join('')}</details>`
}
function dispatch(item){
 const original={...item}
 item.account??=sendingAccount()
 item.box='Sent';item.stamp='Just now';item.due=null
 mail=[item,...mail.filter(m=>m!==item)]
 openBox('Sent',item.id)
 if(narrow){detail=true;render()}
 const recall=async()=>{
   if(original.sealed){
    original.body=await decryptBody(original)
    original.sealed=null
   }
   undoRemote(item.id)
   const relatedIds=mail.filter(x=>x.localCopy===item.id).map(x=>x.id)
   mail=mail.filter(m=>m!==item&&m.localCopy!==item.id)
   alerts=alerts.filter(a=>!relatedIds.includes(a.mid))
   openBox('Drafts')
   compose({...original,id:undefined,to:original.recipient,heading:'Edit your letter',due:null})
 }
 fly(item,false,()=>{
   const count=deliverLocal(item)
   toast(count?'Delivered to demo inbox':'Sent · Demo only',recall,10000,'Undo send')
 },recall)
}
const arrivals=[
 [0,'The little tea shop','I found the tea shop by the river! There’s a table by the window with a lovely view. Shall we stop there before our walk?',2],
 [1,'A few sketches for you','I finished the paper crane sketches this morning. I’d love to show you the folds over coffee.',1],
 [2,'A sunny spot','That café on Oak Street has a table outside. I’ll save you a seat.',0],
 [3,'A postcard on its way','I finally found a stamp for your postcard. Keep an eye on the letterbox!',0]
]
function receive(reply){
 if(!Hub.config().online)return toast('Mail is waiting for the vault to reconnect.')
 const [who,subject,body,label]=arrivals[received++%arrivals.length]
 const id=reply?reply.who:who
 const item={id:serial++,who:id,thread:reply?(reply.thread??reply.id):undefined,subject:reply?'Re: '+(reply.subject||'Your note').replace(/^Re:\s*/i,''):subject,
 body:reply?'Thanks for your note. It was lovely to hear from you! I’ll write back properly this evening.':body,
 label:reply?reply.label:label,stamp:'Just now',box:blocked.has(id)?'Spam':'Inbox',unread:true,star:false}
 item.account=reply?.account||sendingAccount();applyRules(item);recordAlert(item);mail.unshift(item)
 if(item.box==='Spam'){render();toast('Blocked sender · Moved to Spam');return}
 openBox(item.box,item.id)
 fly(item,true,()=>{
   if(narrow){chooseMail(item.id);render()}
   else{item.unread=false;render()}
   toast('Letter received from '+person(id).name.split(' ')[0])
 })
}
function dueQueue(){
 const item=mail.find(m=>m.due&&m.due<=Date.now()&&['Snoozed','Scheduled'].includes(m.box))
 if(!item)return
 if(modal||undo||document.hidden||Hub.shown()||item.box==='Scheduled'&&sendProblem([item.recipient,item.cc,item.bcc].join(','))){setTimeout(dueQueue,1000);return}
 if(item.box==='Scheduled'){dispatch(item);return}
 item.box=blocked.has(item.who)?'Spam':'Inbox';item.due=null;item.unread=true;item.stamp='Just now'
 render()
 toast('A snoozed letter is back',()=>openBox(item.box,item.id),7500,'View')
}
function arm(item,ms){
 item.due=ms
 const check=()=>{
   if(item.due!==ms||!mail.includes(item)||!['Scheduled','Snoozed'].includes(item.box))return
   if(ms>Date.now())setTimeout(check,Math.min(86400000,ms-Date.now()+20))
   else dueQueue()
 }
 check()
}
function snooze(item,ms){
 const before={box:item.box,due:item.due}
 item.box='Snoozed';arm(item,ms)
 openBox('Inbox')
 toast('Snoozed until '+timings(ms),()=>{Object.assign(item,before);if(before.due)arm(item,before.due);openBox(before.box,item.id)})
}
function snoozePicker(){
 show('Remind me later',`<div class="when">${option('nap:15','alarm-clock','In 15 seconds · Demo')}${option('nap:3600','clock-3','In an hour')}${option('nap:86400','calendar-days','Tomorrow at this time')}</div><form id="napForm">${field('Or choose a local time','when',localDate(Date.now()+7200000),'datetime-local','required')}<div class="foot">${submit('Snooze')}</div></form>`)
}
function scheduleNotice(m){
 if(!m.due||!['Scheduled','Snoozed'].includes(m.box))return ''
 const scheduled=m.box==='Scheduled'
 return `<div class="queueNote">${ic('clock-3',18)}<span>${scheduled?'Sends':'Returns'} ${timings(m.due)}</span>${scheduled?btn('now','Send now','textlink')+btn('cancelPlan','Cancel send','textlink'):btn('wake','Unsnooze','textlink')}</div>`
}
async function restoreMail(m){
 if(m.box==='Scheduled'&&m.sealed){
   m.body=await decryptBody(m)
   m.sealed=null
 }
 m.due=null
 const box=m.box==='Scheduled'?'Drafts':'Inbox'
 m.box=box;openBox(box,m.id)
 toast(box==='Drafts'?'Moved to Drafts':'Back in your inbox')
}
function mailMatches(m){
 const p=person(m.who),from=m.out?me:p,to=m.out?p:me
 const wordMatch=(target,value)=>String(target||'').toLowerCase().includes(value)
 const words=query.toLowerCase().match(/(?:[^\s"]+|"[^"]*")+/g)||[]
 return words.every(term=>{
   const q=term.replaceAll('"',''),key=q.split(':')[0],value=q.slice(key.length+1)
   if(value){
     if(key==='from'||key==='to'){const a=key==='from'?from:to;return wordMatch(a.name+' '+a.email,value)}
     if(key==='subject')return wordMatch(m.subject,value)
     if(key==='label')return wordMatch(labels[m.label],value)
     if(key==='in')return m.box.toLowerCase()===value
     if(key==='is')return value==='unread'?m.unread:value==='read'?!m.unread:value==='starred'?m.star:false
     if(key==='has'&&value==='attachment')return m.files?.length||m.id===0
   }
   return wordMatch([p.name,p.email,m.subject,m.body,m.extra,m.cc,m.files?.map(f=>f.name).join(' ')].join(' '),q)
 })
}
function searchTools(){
 show('Find a letter',`<form id="findForm">${field('From','from','','text','placeholder="Name or address"')}${field('Subject contains','subject')}${select('Folder','in',[['','All folders'],...Object.keys({...boxes,...extras}).filter(k=>k!=='Starred').map(k=>[k,k])],'')}${select('Show','status',[['','All letters'],['is:unread','Unread'],['is:starred','Starred'],['has:attachment','With attachments']],'')}<small>Or type a search like “from:Hana is:starred” directly in the search bar.</small><div class="foot">${submit('Search')}</div></form>`)
}
function batchBar(rows){
 const all=rows.length&&rows.every(m=>selectedSet.has(m.id))
 return `<div class="batch">${tool('all',all?'square-check':'square',all?'Deselect all':'Select all')}<strong>${selectedSet.size} selected</strong>${tool('batch:read','mail-open','Mark read')}${tool('batch:Archive','archive','Archive selected')}${tool('batch:Trash','trash-2','Trash selected')}${tool('endBatch','x','Exit selection')}</div>`
}
function batchChange(type){
 const list=mail.filter(m=>selectedSet.has(m.id))
 if(!list.length){toast('Choose at least one letter');return}
 const old=list.map(m=>[m,{box:m.box,unread:m.unread,due:m.due}])
 for(const m of list){
   if(type==='read'){m.unread=false;keptUnread=null}
   else{m.box=type;m.due=null}
 }
 selectedSet=null;selected=listMail()[0]?.id
 toast(`${list.length} ${list.length===1?'letter':'letters'} updated`,()=>{
   old.forEach(([m,v])=>{Object.assign(m,v);if(v.due)arm(m,v.due)})
   selected=listMail()[0]?.id
 })
}
function fileButtons(files,editing=false){
 return (files||[]).map((file,index)=>btn((editing?'detach:':'download:')+index,ic('paperclip',15)+`<span>${esc(file.name)}</span>`+ic(editing?'x':'download',15),'fileChip',(editing?'Remove ':'Download ')+file.name)).join('')
}
function composerExtras(data){
 return `<div class="extras">${btn('copies','Cc / Bcc','textlink')}${btn('attach',ic('paperclip',16)+'Attach','textlink')}${btn('schedule',ic('clock-3',16)+'Send later','textlink')}</div>
 <div class="copies" ${data.cc||data.bcc?'':'hidden'}>${field('Cc','cc',data.cc,'email','multiple')}${field('Bcc','bcc',data.bcc,'email','multiple')}</div>
 <input id="upload" type="file" multiple hidden><div id="attached">${fileButtons(data.files,true)}</div>
 <div class="schedule" hidden>${field('Send at local time','when',localDate(Date.now()+3600000),'datetime-local')}<label class="quick"><input type="checkbox" name="soon"> In 15 seconds instead</label><small>Keep this demo open until delivery.</small></div>`
}
function fileUpdate(){
 composeData.changed=true
 $('#attached').innerHTML=fileButtons(composeData.files,true)
}
document.addEventListener('change',e=>{
 if(e.target.id==='upload'){
   composeData.files.push(...Array.from(e.target.files));e.target.value='';fileUpdate()
 }
})
function startSend(form){
 const record=Object.fromEntries(new FormData(form))
 const trouble=sendProblem([record.to,record.cc,record.bcc].join(','))
 if(trouble)return toast(trouble)

 if(form.elements?.secure?.checked&&!composeData.sealed)return sealMessage(form)
 if($('.schedule').hidden)return saveMessage(false)
 const fields=Object.fromEntries(new FormData(form))
 const ms=fields.soon?Date.now()+15000:Date.parse(fields.when)
 if(!(ms>Date.now()))return toast('Choose a future date and time')
 saveMessage(false,ms)
}


const current=()=>mail.find(m=>m.id===selected)
const handset=()=>['ios','android'].includes(platform)
const platformIcon=p=>p==='web'?'globe':['android','ios'].includes(p)?'smartphone':'monitor'
const switcher=()=>btn('platforms',ic(platformIcon(platform),17)+platforms[platform]+ic('chevron-down',14),'switcher','Switch platform')
const tabBar=()=>Object.entries(modules).map(([id,[name,icon]])=>btn('view:'+id,`<span>${ic(icon,mobile?22:19)}</span>${name}`,id===view?'active':'')).join('')
const theme=()=>tool('theme',dark?'sun':'moon',dark?'Day mode':'Night mode')

const find=()=>`<div class="find">${ic('search',18)}<input type="text" aria-label="Search ${view}" id="search" placeholder="Search ${view}" value="${esc(query)}" autocomplete="off">${query?tool('clear','x','Clear search'):'<kbd>/</kbd>'}${view==='mail'?tool('oriFind','sparkles','Find with Ori','oriFind')+tool('findTools','sliders-horizontal','Advanced search','advanced'):''}</div>`
const compact=()=>innerWidth<1090
function header(){
 if(mobile)return `<header>${tool('drawer','menu','Open navigation')}${brand()}${btn('profile',avatar(me,34),'profile','Profile and settings')}</header>`
 return `<header>${compact()?tool('drawer','menu','Open navigation')+createButton('smallCreate primary'):brand()}<nav aria-label="Workspace">${tabBar()}</nav>${find()}<div class="actions">${switcher()}<i class="separator"></i>${theme()}${tool('settings','settings','Settings')}${btn('profile',avatar(me,34),'profile','Profile and settings')}</div></header>`
}
const createAction=()=>({mail:['compose','square-pen','Compose'],calendar:['newEvent','calendar-plus','New event'],contacts:['newContact','user-round-plus','New contact']})[view]
function createButton(cls='primary compose'){
 const [act,icon,name]=createAction()
 return btn(act,ic(icon,20)+`<span>${name}</span>${!mobile&&!compact()?'<kbd>C</kbd>':''}`,cls,name)
}
const unread=()=>mail.filter(m=>inAccount(m)&&m.box==='Inbox'&&m.unread).length
function sidebar(){
 const folders=Object.entries({...boxes,...(foldersOpen?extras:{})}).map(([box,icon])=>{
  let count=box==='Inbox'?unread():box==='Drafts'||Object.hasOwn(extras,box)?mail.filter(m=>inAccount(m)&&m.box===box).length:0
  return btn('folder:'+box,ic(icon)+box+(count?`<b>${count}</b>`:''),'folder '+(folder===box?'active':''),box)
 }).join('')
 const groups=labels.map((s,id)=>btn(view==='calendar'?'calLabel:'+id:'folder:L'+id,`<i style="--color:${colors[id%5]}"></i><span>${esc(s)}</span>`,'folder label '+(folder==='L'+id?'active':''),s)).join('')
 return `<aside aria-label="${modules[view][0]} navigation">${createButton()}<div class="rail">${view==='calendar'?miniCalendar():view==='contacts'?`<small>Directory</small>${btn('group:all',ic('users-round')+'All contacts','folder '+(folder==='all'?'active':''))}${btn('group:fav',ic('star')+'Favorites','folder '+(folder==='fav'?'active':''))}`:folders+btn('folders',ic(foldersOpen?'chevron-down':'chevron-right')+(foldersOpen?'Less':'More'),'folder','Scheduled, Snoozed and Spam')}
 ${view!=='contacts'?`<div class="railtitle">${view==='mail'?'Labels':'My calendars'}${view==='mail'?tool('addLabel','plus','Create label'):''}</div>${groups}`:''}</div>
 <div class="land">${scene(dark?'flight-night':'flight-day','Tsuru delivering Ori over the lake')}</div></aside>`
}
function listMail(){
 return mail.filter(m=>inAccount(m)&&(query?mailMatches(m):folder==='Starred'?m.star&&m.box!=='Trash':folder.startsWith('L')?m.label===+folder.slice(1)&&m.box!=='Trash':m.box===folder)&&(!onlyUnread||m.unread||m.id===keptUnread)&&(!onlyStarred||m.star))
}
const star=m=>tool('star:'+m.id,'star',m.star?'Remove star':'Star message',m.star?'gold':'')
const mailRow=m=>{
 const name=m.out&&m.who===9&&m.recipient!==me.email?(m.recipient||'No recipient'):person(m.who).name
 const selectedRow=selectedSet?selectedSet.has(m.id):!narrow&&selected===m.id
 return `<div class="row ${selectedRow?'sel':''} ${m.unread?'unread':''}">
 ${btn((selectedSet?'toggle:':'read:')+m.id,`${selectedSet?'<i class="selector">'+ic(selectedSet.has(m.id)?'square-check':'square')+'</i>':avatar(person(m.who),39)}<span class="summary"><span class="from"><strong>${m.out?'To: ':''}${esc(name)}</strong><time>${esc(m.stamp)}</time></span><span class="subject">${m.files?.length?ic('paperclip',14):''}${m.sealed?ic('lock-keyhole',14):''}${esc(hidePreviews?'Private letter':m.subject||'(No subject)')}</span><span class="snippet">${esc(m.due&&Object.hasOwn(extras,m.box)?timings(m.due):hidePreviews?'Open to read':m.sealed?'Encrypted letter':plainText(m.body))}</span></span>`,'openMail')}${star(m)}</div>`
}
function inbox(){
 const rows=listMail(),title=query?'Search results':folder.startsWith('L')?labels[+folder.slice(1)]:folder
 const tabs=`<div class="quickfilters" role="group" aria-label="Show messages">${[['all','All'],['unread','Unread'],['starred','Starred']].map(([k,label])=>btn('filter:'+k,label,(onlyUnread?'unread':onlyStarred?'starred':'all')===k?'active':'')).join('')}${tool('beginBatch','square-check','Select messages')}</div>`
 return `<section class="inbox pane"><div class="listhead mailhead"><h1 title="${esc(title)}"><button class="accountTitle" data-do="accounts" aria-label="Switch inbox"><span>${esc(folder==='Inbox'&&!query?(account==='all'?'Inbox':accountName(account)):title)}</span>${ic('chevron-down',16)}</button></h1>${folder==='Inbox'&&!query?`<span class="count" aria-label="${unread()} unread">${unread()}</span>`:''}<div class="actions">${tool('receive','refresh-cw','Check mail · Receive a demo letter')}${tool('filters','list-filter','Inbox tools')}${mobile?createButton('mobileCreate primary'):''}</div></div>${mobile?find():''}${selectedSet?batchBar(rows):tabs}<div class="scroll mails">${rows.map(mailRow).join('')||(onlyStarred?illustration('No starred mail','Star a message to see it here.','luna','filter:all','Show all'):mailPause())}</div></section>`
}
const ask=()=>btn('ai',ic('sparkles',17)+'Ask Ori','ask')
const tag=id=>`<span class="tag" style="--color:${colors[id%5]}">${esc(labels[id])}</span>`

function reader(){
let m=current()
if(!m)return quietReader()
let p=person(m.who), list=listMail(),n=list.indexOf(m), plan=plans[m.id],added=events.find(e=>e.source===m.id)
let back=narrow?tool('back','chevron-left','Back to messages'):''
return `<section class="reader pane"><div class="utilities">${back}${tool('move:'+(m.box==='Archive'||m.box==='Trash'?'Inbox':'Archive'),m.box==='Archive'||m.box==='Trash'?'inbox':'archive',m.box==='Archive'||m.box==='Trash'?'Move to inbox':'Archive')}${m.box!=='Trash'?tool('move:Trash','trash-2','Move to trash'):''}${tool('unread',m.unread?'mail-open':'mail',m.unread?'Mark as read':'Mark unread')}${!mobile&&!m.out&&m.box!=='Snoozed'&&m.box!=='Trash'?tool('snooze','clock-3','Snooze'):''}${tool('more','ellipsis','More actions')}${!mobile?`<span class="divider"></span>`:''}${ask()}${!mobile&&n>=0?`<div class="pager"><time>${n+1} of ${list.length}</time>${tool('read:'+list[(n+list.length-1)%list.length].id,'chevron-left','Previous message')}${tool('read:'+list[(n+1)%list.length].id,'chevron-right','Next message')}</div>`:''}</div>
<div class="scroll letter"><article><div class="headline"><h1>${esc(m.subject||'(No subject)')}</h1>${tag(m.label)}${star(m)}</div>
<div class="sender">${btn('contact:'+(m.out?9:p.id),avatar(m.out?me:p,44)+`<span><strong>${esc(m.out?me.name:p.name)}</strong><small>${m.out?'To '+esc(m.recipient??p.name):'To me'}</small></span>`,'identity')}<time>${m.id===0?'<span>Apr 8, </span>':''}${esc(m.stamp)}</time>${tool('reply','reply','Reply')}</div>
<div class="deliveryMeta">${scheduleNotice(m)}${letterMeta(m)}${m.cc?'<small>Cc '+esc(m.cc)+'</small>':''}${m.out&&m.bcc?'<small>Bcc '+esc(m.bcc)+'</small>':''}</div><div class="copy">${m.out||m.localCopy||m.sealed?'':`<p>Hi ${esc(me.name.split(' ')[0])},</p>`}${m.sealed?lockedLetter(m):richBody(m.body)}${m.id===0?btn('photo',`<img src="${asset('kyoto.webp')}" alt="Cherry blossoms on a sunny riverside in Kyoto">`,'kyoto','Enlarge Kyoto photo'):''}${m.extra?`<p>${esc(m.extra)}</p>`:''}${m.out||m.localCopy||m.sealed?'':`<p class="sign">${m.id===0?'Hana':esc(p.name.split(' ')[0])}</p>`}</div>
${m.invite?inviteCard(m):''}${m.files?.length?'<div class="files">'+fileButtons(m.files)+'</div>':''}
${plan?`<div class="suggest">${ori()}<div><strong>${ic(added?'calendar-check':'sparkles',15)}${added?'On your calendar':'Suggested by Ori'}</strong><small>${esc(added?added.title:plan[0])} · ${fmt(added?added.day:plan[1])}, ${time(added?added.start:plan[2])}</small></div>${btn(added?'event:'+added.id:'suggest',added?'View event':'Add to calendar','secondary')}</div>`:''}
${m.destinations?.map(uid=>btn('member:'+uid,'Preview '+esc(Hub.person(uid).name)+'’s inbox','secondary reviewDest')).join('')||''}${thread(m)}</article></div><div class="replies">${m.box==='Sent'?btn('sampleReply',ic('mail-plus',17)+'Receive reply','secondary'):''}${m.box==='Drafts'?btn('editDraft',ic('square-pen',17)+'Edit draft','secondary'):btn('reply',ic('reply',17)+'Reply','secondary')}${btn('forward',ic('forward',17)+'Forward','secondary')}${btn('draft',ic('sparkles',16)+'Draft with Ori','textlink')}</div>
</section>`
}


const weekStart=d=>shift(d,-((date(d).getDay()+6)%7))
const days=(start,num)=>Array.from({length:num},(_,i)=>shift(start,i))
const monthStart=d=>d.slice(0,8)+'01'
const monthTitle=()=>fmt(day,{month:'long',year:'numeric'})
function monthGrid(){
 const dates=days(weekStart(monthStart(day)),42)
 return dates.slice(0,dates[35].slice(0,7)===day.slice(0,7)?42:35)
}
const weekday=d=>fmt(d,{weekday:'short'})
const daynum=d=>date(d).getDate()
const onDay=d=>events.filter(e=>e.day===d&&(!query||[e.title,labels[e.label],person(e.who)?.name].join(' ').toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>a.start.localeCompare(b.start))
function miniCalendar(){
return `<div class="minihead"><strong>${monthTitle()}</strong>${tool('month:-1','chevron-left','Previous month')}${tool('month:1','chevron-right','Next month')}</div><div class="mini">${'MTWTFSS'.split('').map(s=>`<span>${s}</span>`).join('')}${monthGrid().map(d=>btn('day:'+d,daynum(d),d===day?'picked':d===today?'accent':d.slice(0,7)!==day.slice(0,7)?'faded':'',fmt(d))).join('')}</div>`
}

const minutes=e=>{let [h,m]=e.start.split(':').map(Number);return h*60+m}
function eventChip(e,position=''){
 const tip=`${e.title}, ${time(e.start)}, ${e.duration} min`
 return `<button type="button" aria-label="${esc(tip)}" title="${esc(tip)}" class="event" data-do="event:${e.id}" style="--color:${colors[e.label%5]};${position}"><strong>${esc(e.title)}</strong><span>${time(e.start)}</span></button>`
}
// Pack intersecting events into parallel lanes. Tiny events reserve a full hit area.
function weekEvents(date){
 const minHeight=innerWidth<=1250||large?54:48
 let group=[],ends=[],html=''
 function pack(){
   group.forEach(({event,lane,start,end})=>{
     html+=eventChip(event,`top:${start}px;height:${end-start-2}px;left:calc(${100*lane/ends.length}% + 2px);width:calc(${100/ends.length}% - 4px)`)
   })
   group=[];ends=[]
 }
 for(let event of onDay(date)){
   let start=Math.min(minutes(event)*76/60,24*76-minHeight)
   const end=Math.min(24*76,start+Math.max(minHeight,event.duration*76/60))
   if(ends.length&&start>=Math.max(...ends))pack()
   let lane=ends.findIndex(t=>t<=start)
   if(lane<0)lane=ends.length
   ends[lane]=end;group.push({event,start,end,lane})
 }
 pack()
 return html
}

function calendar(){
const week=days(weekStart(day),7)
const dayHead=d=>btn('day:'+d,`<span>${weekday(d)}</span><b>${daynum(d)}</b>${mobile&&onDay(d).length?'<i></i>':''}`,d===day?'picked':d===today?'accent':'',fmt(d))
const titles=week.map(dayHead).join('')
const hrs=Array.from({length:24},(_,i)=>String(i).padStart(2,'0')+':00')
const entries=query?[...new Set(events.map(e=>e.day).filter(d=>onDay(d).length))].sort():[day]
let agenda=entries.map(d=>`<div class="agendahead"><h2>${fmt(d,{weekday:'long',month:'short',day:'numeric'})}</h2>${tool('dayEvent:'+d,'plus','Add event')}</div>${onDay(d).map(e=>btn('event:'+e.id,`<span>${time(e.start)}<small>${e.duration} min</small></span><i style="--color:${colors[e.label%5]}"></i><div><strong>${esc(e.title)}</strong><small>${esc(e.who!==''?person(e.who).name:labels[e.label])}</small></div>`,'agendaevent')).join('')||freeDay()}`).join('')
return `<section class="calendar pane"><div class="listhead"><h1>${query?'Results':mobile?btn('calendarView',monthTitle()+ic(monthView?'chevron-up':'chevron-down',15),'calToggle',monthView?'Show week':'Show month'):monthTitle()}</h1>${btn('today','Today','secondary')}${tool('period:-1','chevron-left','Previous')}${tool('period:1','chevron-right','Next')}${!mobile?btn('calendarView',ic(monthView?'calendar-range':'calendar',17)+(monthView?'Week':'Month'),'secondary'):''}${!mobile?ask():''}</div>
${mobile?find():''}${query||mobile?`<div class="scroll agenda">${!query?monthView?`<div class="mini phoneMonth">${week.map(d=>`<span>${weekday(d)}</span>`).join('')}${monthGrid().map(d=>btn('day:'+d,daynum(d)+(onDay(d).length?'<i></i>':''),(d===day?'picked ':'')+(day.slice(0,7)!==d.slice(0,7)?'faded':''),fmt(d))).join('')}</div>`:`<div class="days">${titles}</div>`:''}${agenda||illustration('No matching plans','Try searching for a different word.','luna','clear','Clear search')}</div>`:monthView?`<div class="monthdays" style="--weeks:${monthGrid().length/7}">${week.map(d=>`<span>${weekday(d)}</span>`).join('')}${monthGrid().map(d=>`<div class="${day.slice(0,7)!==d.slice(0,7)?'faded':''}">${btn('day:'+d,daynum(d),d===day?'picked':'',fmt(d))}${onDay(d).map(e=>eventChip(e)).join('')}</div>`).join('')}</div>`:`<div class="days">${titles}</div><div class="scroll timeline"><div class="hours">${hrs.map(h=>`<time>${time(h)}</time>`).join('')}</div>${week.map(d=>`<div class="daycol ${d===day?'focusday':''}">${hrs.map(h=>`<button class="slot" data-do="slot:${d}:${h.slice(0,2)}" aria-label="Add event ${fmt(d)} at ${time(h)}"></button>`).join('')}${weekEvents(d)+(d===day&&!onDay(d).length?btn('newEvent',paper(dark?'luna':'pip')+'A free day','freeDay','Add an event'):'')}</div>`).join('')}</div>`}
</section>`
}
let favorites=new Set([0,2,3])
const contactMatches=p=>!p.removed&&(folder!=='fav'||favorites.has(p.id))&&[p.name,p.email,p.role].join(' ').toLowerCase().includes(query.toLowerCase())
function directory(){
let list=people.filter(contactMatches).sort((a,b)=>a.name.localeCompare(b.name))
return `<section class="inbox pane directory"><div class="listhead"><h1>${folder==='fav'?'Favorites':'Contacts'}</h1><span class="count">${list.length}</span><div class="actions">${tool('contactData','book-user','Import and export contacts')}${tool('newContact','user-round-plus','New contact')}</div></div>${mobile?find():''}<div class="scroll people">${list.map(p=>btn('contact:'+p.id,avatar(p,42)+`<span><strong>${esc(p.name)}</strong><small>${esc(p.email)}</small></span>${favorites.has(p.id)?ic('star',16):''}`,'identity '+(!narrow&&contact===p.id?'sel':''))).join('')||illustration(query?'No one by that name':'Your favorite people',query?'Try another name or email address.':'Star someone to keep them here.','pip',query?'clear':'group:all',query?'Clear search':'All contacts')}</div></section>`
}
function personPage(){
if(!narrow&&!people.some(contactMatches))return quietReader()
let p=person(contact)
let recent=mail.filter(m=>inAccount(m)&&m.who===contact&&m.box!=='Trash').slice(0,4)
return `<section class="reader pane"><div class="utilities">${narrow?tool('back','chevron-left','Back to contacts'):''}${tool('favorite','star',favorites.has(contact)?'Remove favorite':'Add favorite',favorites.has(contact)?'gold':'')}${tool('editContact','square-pen','Edit contact')}${ask()}</div><div class="scroll"><div class="bio"><div class="cover">${paper('tsuru')}</div>${avatar(p,92)}<h1>${esc(p.name)}</h1><p>${esc(p.role)}</p><div class="actions">${btn('write',ic('mail',17)+'Email','primary')}${btn('meet',ic('calendar-plus',17)+'Schedule','secondary')}</div></div>
<div class="info">${btn('write',ic('mail')+esc(p.email),'contactline')}${p.phone?`<div class="contactline">${ic('phone')}${esc(p.phone)}</div>`:''}
<h2>Recent mail</h2>${recent.map(m=>btn('related:'+m.id,`${ic('mail-open')}<span>${esc(m.subject)}</span><time>${esc(m.stamp)}</time>`,'contactline')).join('')||illustration('A first hello', 'Send a note to '+p.name.split(' ')[0]+'.','tsuru','write','Write a letter')}
${events.some(e=>e.who===contact&&e.day>=today)?'<h2>Upcoming events</h2>':''}${events.filter(e=>e.who===contact&&e.day>=today).map(e=>btn('event:'+e.id,ic('calendar-days')+`<span>${esc(e.title)}</span><time>${fmt(e.day)}</time>`,'contactline')).join('')}</div></div></section>`
}

// The divider belongs to the pane, so resizing does not move the global navigation.
let preferredWidth=0, dragging=null
try{preferredWidth=Number(localStorage.getItem('inkfold.list-width'))||0}catch{}
function sizeList(width=preferredWidth,save=false){
 const pane=$('main .inbox'),bar=$('.grip')
 if(!pane||!bar||!pane.parentElement.clientWidth)return
 const upper=Math.max(304,Math.min(510,pane.parentElement.clientWidth-470))
 const clamped=Math.round(Math.min(upper,Math.max(304,width)))
 pane.style.width=width?clamped+'px':''
 bar.setAttribute('aria-valuemax',upper)
 bar.setAttribute('aria-valuenow',pane.offsetWidth)
 if(save){
   preferredWidth=width?clamped:0
   try{localStorage.setItem('inkfold.list-width',String(preferredWidth))}catch{}
 }
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.matches('.grip')||e.button!==0)return
 dragging=e.pointerId;e.target.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(e.pointerId===dragging&&e.target.matches('.grip'))sizeList(e.clientX-$('.panes').getBoundingClientRect().left)
})
document.addEventListener('lostpointercapture',e=>{
 if(e.pointerId!==dragging)return
 dragging=null
 if($('.grip'))sizeList($('.inbox').offsetWidth,true)
})
document.addEventListener('dblclick',e=>{if(e.target.matches('.grip'))sizeList(0,true)})
document.addEventListener('keydown',e=>{
if(Hub.shown())return
 if(!e.target.matches('.grip'))return
 const width=$('.inbox').offsetWidth
 const targets={ArrowLeft:width-16,ArrowRight:width+16,Home:304,End:510,Enter:0}
 if(Object.hasOwn(targets,e.key)){e.preventDefault();sizeList(targets[e.key],true)}
})
window.addEventListener('resize',()=>sizeList())


function render(){
const oldList=$('.mails')||$('.people')
if(oldList)lastListScroll=oldList.scrollTop
const previousTimeline=$('.timeline')?.scrollTop
const oldFolder=app.dataset.context
const context=[view,folder,query,onlyUnread,onlyStarred].join('|')
app.dataset.context=context
if(oldFolder!==context)lastListScroll=0
let scrolling=oldFolder===context?lastListScroll:0
mobile=handset()||innerWidth<800
narrow=mobile
let nativeDesktop=!mobile&&platform!=='web'
document.body.className=[platform,dark?'dark':'',mobile?'mobile':'',handset()?'handset':'',narrow?'narrow':'',large?'large':'',dense?'dense':'',handwriting?'handwriting':'',compact()?'compactLayout':'',nativeDesktop?'desktop':'',detail?'detail':''].join(' ')
document.title=`${modules[view][0]} · Inkfoldmail · ${platforms[platform]}`
$('#chooser').innerHTML=handset()?Object.keys(platforms).map(k=>btn('os:'+k,ic(platformIcon(k),16)+platforms[k],k===platform?'active':'')).join(''):''
let status=mobile&&handset()?`<div class="status"><b>9:41</b><i></i>${ic('signal',16)}${ic('wifi',16)}${ic('battery-full',19)}</div>`:nativeDesktop?`<div class="titlebar"><div>${platform==='macos'?'<i></i><i></i><i></i>':ic('minus',15)+ic('square',13)+ic('x',16)}</div>Inkfoldmail · ${modules[view][0]}</div>`:''
let single=narrow&&detail&&view!=='calendar'
let content=view==='calendar'?calendar():`${single?'':view==='contacts'?directory():inbox()}${narrow?'':'<div class="grip" role="separator" aria-orientation="vertical" aria-label="Resize list" title="Drag to resize. Double-click to reset." aria-valuemin="304" tabindex="0"></div>'}${!narrow||single?view==='contacts'?personPage():reader():''}`
app.innerHTML=status+`${mobile&&single?'':header()}<div class="shell page-${view}">${mobile||compact()?'':sidebar()}<main><div class="panes">${content}</div>${mobile&&!single?`<nav class="bottom" aria-label="Workspace">${tabBar()}${btn('ai',`<span>${ori()}</span>Ask Ori`)}</nav>`:''}</main></div>`
sizeList()
for(const el of app.querySelectorAll('nav button.active,.folder.active'))el.setAttribute('aria-current','page')
for(const el of app.querySelectorAll('.quickfilters button:not(.tool)'))el.setAttribute('aria-pressed',String(el.classList.contains('active')))
if($('.timeline'))$('.timeline').scrollTop=previousTimeline??7.65*76
if($('.mails')||$('.people'))($('.mails')||$('.people')).scrollTop=scrolling
try{history.replaceState(null,'',`?platform=${platform}&view=${view}`)}catch{}
}
function dismiss(){
 if(modal==='auth')return
 if(modal==='writer'&&composeData.changed&&$('#composeForm'))return saveMessage(true)
 close()
}
function close(){
 if(delivery)return finishDelivery()
 clearTimeout(thinkingTimer);panel.innerHTML='';modal='';app.inert=false;$('#chooser').inert=false
 if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
 lastFocus=null
}
function show(title,content,kind=''){
 clearTimeout(thinkingTimer)
if(!modal)lastFocus=document.activeElement
modal=kind||'dialog'
panel.innerHTML=`<div class="shade"><div class="dialog ${kind}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="dialoghead"><h2>${esc(title)}</h2>${tool('close','x','Close')}</div>${content}</div></div>`
// Let long forms scroll without pushing their submit buttons off screen.
const editor=panel.querySelector('.dialoghead + form')
const foot=editor?.querySelector('.foot')
if(foot){
 const fields=document.createElement('div')
 fields.className='fields'
 while(editor.firstChild!==foot)fields.append(editor.firstChild)
 editor.insertBefore(fields,foot)
}
app.inert=true;$('#chooser').inert=true
const focusTarget=(!mobile&&panel.querySelector('input:not([type=hidden]):not([type=file]),textarea'))||panel.querySelector('.dialoghead button')
focusTarget?.focus({preventScroll:true})
}
function toast(msg,restore=null,duration=4000,actionLabel='Undo'){
clearTimeout(timer);undo=restore;notice.innerHTML=`<div>${esc(msg)}${restore?btn('undo',actionLabel):''}</div>`
timer=setTimeout(()=>{notice.innerHTML='';undo=null},duration)
}
const option=(act,icon,name,checked=false)=>btn(act,ic(icon)+esc(name)+(checked?ic('check') :''),'option')
const field=(title,name,val='',type='text',props='')=>`<label>${title}<input type="${type}" name="${name}" value="${esc(val)}" ${props}></label>`
const submit=title=>`<button class="primary" type="submit">${title}</button>`
const select=(label,name,opts,val)=>`<label>${label}<select name="${name}">${opts.map(([k,v])=>`<option value="${k}" ${String(k)===String(val)?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
function newEvent(data={}){
eventData={title:'',day,start:'10:00',duration:30,label:0,who:'',...data}
let e=eventData
show(e.id!=null?'Event details':'New event',`<form id="eventForm">${field('Title','title',e.title,'text','required')}${field('Date','day',e.day,'date','required min="1900-01-01" max="2099-12-31"')}<div class="pair">${field('Start','start',e.start,'time','required')}${select('Duration','duration',[15,30,45,60,90,120].map(x=>[x,x+' min']),e.duration)}</div>${select('With','who',[['','Just me'],...people.filter(p=>!p.removed).map(p=>[p.id,p.name])],e.who)}${select('Calendar','label',labels.map((s,k)=>[k,s]),e.label)}${eventExtras(e)}
<div class="foot">${e.id!=null?btn('deleteEvent','Delete','danger'):''}${submit(e.id!=null?'Save changes':'Add to calendar')}</div></form>`)
}
function contactForm(p={}){
show(p.id==null?'New contact':'Edit contact',`<form id="contactForm" data-id="${p.id??''}">${field('Full name','name',p.name,'text','required')}${field('Email','email',p.email,'email','required')}${field('Phone','phone',p.phone,'tel')}${field('Role','role',p.role)}<div class="foot">${p.id!=null&&p.id!==9?btn("removeContact:"+p.id,"Delete","danger"):""}${submit('Save contact')}</div></form>`)
}
function compose(data={}){
composeData={...data,changed:false,files:[...(data.files||[])]}
show(data.heading||'New message',`<form id="composeForm">${senderSelect(data)}${field('To','to',data.to,'email','list="addresses" multiple required')}<datalist id="addresses">${people.filter(p=>!p.removed).map(p=>`<option value="${esc(p.email)}">${esc(p.name)}</option>`).join('')}</datalist>${composerExtras(data)}${field('Subject','subject',data.subject)}${editorBody(data)}
<div class="writing">${btn('improve',ic('sparkles',17)+'Polish with Ori','textlink')}${btn('saveDraft','Save draft','textlink')}</div><div class="foot"><small>Demo only · Local delivery</small>${submit(ic('send',17)+'Send')}</div></form>`,'writer')
}


function replyData(auto=false){
let m=current(),p=person(m.who)
let drafts=['Friday at 2 PM works for me! That view is beautiful. Let’s pick a few places to visit on our call.','I’ll send the updated screens by Thursday. I agree that the illustrations need more room.','Saturday at 10 sounds perfect! See you on Oak Street.','I’ll review the milestones before standup. Thanks for the update!','Lisbon looks lovely! I can’t wait to see the postcards.','I’d love to come over on Sunday. I’ll bring a record.']
return {heading:'Reply',account:m.account,thread:m.thread??m.id,to:p.email,label:m.label,subject:m.subject.startsWith('Re:')?m.subject:'Re: '+m.subject,body:auto?`Hi ${p.name.split(' ')[0]},\n\n${drafts[m.id]||`Thanks for sharing this. I’ll take another look at ${m.subject.toLowerCase()} and get back to you soon.`}\n\n${me.name.split(' ')[0]}`:''}
}
function aiPanel(){
let m=current(),isMail=view==='mail'&&m,p=view==='contacts'?person(contact):isMail?person(m.who):null
let title=isMail?m.subject:view==='contacts'?p.name:view==='mail'?'Choose a message to get started':fmt(day)
let options=view==='mail'&&!m?[]:isMail?[['Summarize','summary'],['Draft a reply','draft'],[plans[m.id]?'Plan meeting':'Schedule','suggest']]:view==='contacts'?[['Catch me up','summary'],['Write email','write'],['Schedule','meet']]:[['Plan my day','summary'],['Find free time','free'],['New event','newEvent']]
options.unshift(['Find mail','oriFind'])
show('Ask Ori',`<div class="aiintro">${ori()}<div><strong>${esc(title)}</strong><small>Local search · ${useDeviceModel?'Browser model':'Sample replies'}</small></div></div><div class="chat">${conversation.map(([who,t])=>`<p class="${who}">${esc(t)}</p>`).join('')}</div><div class="prompts">${options.map(([title,a])=>btn(a,title,'secondary')).join('')}</div><form id="askForm"><input name="text" aria-label="Ask Ori" placeholder="Ask about ${isMail?'this message':p?'this contact':'your day'}…" required><button type="submit" aria-label="Ask" class="primary">${ic('send',17)}</button></form>`,'assistant')
$('.chat').scrollTop=$('.chat').scrollHeight
}
function respond(q,preview=false){
if(!/free time|availability|available|plan my day/i.test(q)&&(isMailQuestion(q)||view==='mail'&&!/summari[sz]|draft|reply|write|schedule|meeting|agenda|calendar|my day/i.test(q)))return searchWithOri(q)
const m=current(),mailMode=view==='mail'&&m
if(useDeviceModel&&mailMode&&!m.sealed&&/summari[sz]/i.test(q))return generateLocal('summary',m)
if(/draft|reply|write/i.test(q)&&mailMode)return action('draft')
if(/schedule|meeting|create|add event/i.test(q))return thinking('Finding a time for you…',()=>action(mailMode?'suggest':view==='contacts'?'meet':'newEvent'))
let response
let targetDay=/friday/i.test(q)?friday:/today/i.test(q)?today:day
let busy=events.filter(e=>e.day===targetDay).sort((a,b)=>a.start.localeCompare(b.start))
if(/free|available/i.test(q)){
let slots=[9,10,11,12,13,14,15,16,17].filter(h=>busy.every(e=>{let t=+e.start.slice(0,2)*60 + +e.start.slice(3);return t>=h*60+30||t+e.duration<=h*60}))
response=slots.length?`On ${fmt(targetDay)}, you have 30 minutes free at ${slots.slice(0,3).map(h=>time(String(h).padStart(2,'0')+':00')).join(', ')}.`:'There are no open half-hour slots on the hour during your workday.'
}else if(view==='calendar'||/agenda|calendar|my day/i.test(q)){
response=`${fmt(targetDay)}\n`+(busy.map(e=>`${time(e.start)} · ${e.title}`).join('\n')||'No events scheduled.')
}else if(mailMode){
response=['Hana found a place in Kyoto for cherry blossom season. She’s asking if you can plan the trip together on Friday, April 10 at 2 PM.','Leo suggests shortening the intro and giving the illustrations more space. He needs the updated screens by Thursday.','Amara invited you to coffee on Oak Street this Saturday at 10 AM.','Arjun wants you to review the beta milestones before standup.'][m.id]||`${person(m.who).name} · ${m.subject}\n${m.extra||m.body.split(/(?<=[.?!]) /).slice(-1)[0]}`
}else if(view==='contacts'){
let p=person(contact)
response=`${p.name} · ${p.email}\n`+mail.filter(m=>inAccount(m)&&m.who===contact&&m.box!=='Trash').slice(0,3).map(m=>m.subject).concat(events.filter(e=>e.who===contact).map(e=>`${fmt(e.day)} · ${e.title}`)).join('\n')
}else response='Choose a message to summarize it or draft a reply.'
thinking(view==='contacts'?'Looking through your notes…':view==='calendar'?'Checking your day…':(mailMode?'Reading '+person(m.who).name.split(' ')[0]+'’s note…':'Looking through your mail…'),()=>{
 conversation.push(['user',q],['oriReply',response]);aiPanel()
},preview)
}
function go(v){
view=v;query='';selectedSet=null;onlyUnread=false;onlyStarred=false;keptUnread=null;detail=false;folder=v==='contacts'?'all':'Inbox'
if(v==='mail')selected=listMail()[0]?.id
}
function chooseMail(id){
selected=+id;detail=true
if(current()){if(onlyUnread)keptUnread=selected;current().unread=false}
}
function action(cmd){
const [key,val,hour]=cmd.split(':'),m=current()
if(modal==='auth'&&!['auth','authTheme','fillCode','enterDemo'].includes(key))return
const p=m&&person(m.who)
let scrollPos=$('.letter')?.scrollTop
const oldFocus=document.activeElement?.dataset?.do
if(delivery)return finishDelivery(key==='undoDispatch')
if(portalAction(key,val)||extraAction(key,val,m))return
if(key==='copies'){$('.copies').hidden=!$('.copies').hidden;return}
if(key==='schedule'){
 const el=$('.schedule');el.hidden=!el.hidden
 $('#composeForm button[type=submit]').innerHTML=el.hidden?ic('send',17)+'Send':ic('clock-3',17)+'Schedule'
 return
}
if(key==='attach')return $('#upload').click()
if(key==='detach'){composeData.files.splice(+val,1);fileUpdate();return}
if(key!=='close'&&key!=='photo'&&key!=='undo'&&key!=='theme'&&key!=='size'&&key!=='improve'&&key!=='saveDraft')close()
switch(key){
case 'close':dismiss();return
case 'undo':{const callback=undo;notice.innerHTML='';undo=null;if(callback)callback();break}
case 'receive':return receive()
case 'sampleReply':return receive(m)
case 'folders':foldersOpen=!foldersOpen;if(mobile||compact())return action('drawer');break
case 'download':{
 const file=m.files[+val],a=document.createElement('a')
 a.download=file.name;a.href=URL.createObjectURL(file);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}
case 'density':dense=!dense;break
case 'handwriting':handwriting=!handwriting;break
case 'motion':motionOn=!motionOn;toast(motionOn?'Delivery animation on':'Delivery animation off');break
case 'privacy':hidePreviews=!hidePreviews;toast(hidePreviews?'Previews hidden':'Previews visible');break
case 'snooze':return snoozePicker()
case 'nap':return snooze(m,Date.now()+Number(val)*1000)
case 'wake':case 'cancelPlan':return restoreMail(m)
case 'now':return dispatch(m)
case 'block':{
 if(blocked.has(m.who)){blocked.delete(m.who);toast('Sender unblocked')}
 else{blocked.add(m.who);m.box='Spam';m.due=null;openBox('Inbox');toast('Sender blocked',()=>{blocked.delete(m.who);m.box='Inbox';selected=m.id})}
 break}
case 'unblock':blocked.delete(+val);toast('Sender unblocked');break
case 'blocks':return show('Blocked senders',[...blocked].map(id=>option('unblock:'+id,'ban','Unblock '+person(id).name)).join('')||'<p>No blocked senders.</p>','compact')
case 'findTools':return searchTools()
case 'beginBatch':selectedSet=new Set();detail=false;break
case 'endBatch':selectedSet=null;break
case 'toggle':if(selectedSet.has(+val))selectedSet.delete(+val);else selectedSet.add(+val);break
case 'all':{let list=listMail();selectedSet=list.every(m=>selectedSet.has(m.id))?new Set():new Set(list.map(m=>m.id));break}
case 'batch':batchChange(val);break
case 'companions':return chooseFriend()
case 'pick':friend=val;try{localStorage.setItem('inkfold.companion',friend)}catch{};toast(friends[friend]+' is here to keep you company.');break
case 'platforms':return show('Switch platform',Object.entries(platforms).map(([k,name])=>option('os:'+k,platformIcon(k),name,k===platform)).join(''),'compact')
case 'os':platform=val;break
case 'drawer':show('Navigation',`<div class="actions">${switcher()}${theme()}</div>${sidebar()}`,'drawer');return
case 'theme':dark=!dark;close();break
case 'settings':return show('Settings',`<div class="identity">${avatar(me,46)}<span><strong>${esc(me.name)}</strong><small>${esc(me.email)}</small></span></div>${option('profile','circle-user-round','Your workspace')}${Hub.admin()?option('office:overview','shield-check','Admin console'):''}${option('tour','sparkles','Paper moments')}${settingsLinks()}${option('platforms',platformIcon(platform),'Platform · '+platforms[platform])}${option('theme',dark?'sun':'moon',dark?'Day mode':'Night mode')}${btn('companions',paper(friend)+'Paper friend · '+friends[friend],'option pal')}${option('motion','send',motionOn?'Turn off delivery animation':'Turn on delivery animation')}${option('privacy',hidePreviews?'eye':'eye-off',hidePreviews?'Show message previews':'Hide message previews')}${option('oriBrain','sparkles','Ori intelligence')}${option('blocks','ban','Blocked senders')}${option('density','list',dense?'Comfortable spacing':'Compact spacing')}${option('handwriting','pen-line',handwriting?'Use standard message text':'Use handwritten message text')}${option('size','settings-2',large?'Standard text':'Larger text')}<p class="hint">Interactive mockup with sample data. Ori searches locally. Writing suggestions use sample text unless enabled in Ori intelligence. Reload to restore the demo.</p>`,'compact')
case 'size':close();large=!large;break
case 'view':go(val);break
case 'back':detail=false;if(keptUnread!=null){keptUnread=null;selected=listMail()[0]?.id}break
case 'folder':selectedSet=null;folder=val;onlyUnread=false;keptUnread=null;onlyStarred=false;query='';detail=false;selected=listMail()[0]?.id;break
case 'group':folder=val;detail=false;if(!contactMatches(person(contact)))contact=people.find(contactMatches)?.id??contact;break
case 'filters':return show('Inbox tools',option('oriFind','sparkles','Find with Ori')+option('rules','list-filter','Mail rules')+option('alerts','mail-check','Notifications')+option('receive','refresh-cw','Receive a demo letter')+option('findTools','search','Advanced search')+option('beginBatch','square-check','Select messages')+option('filter:all','mail','All messages',!onlyUnread&&!onlyStarred)+option('filter:unread','mail-open','Unread only',onlyUnread)+option('filter:starred','star','Starred only',onlyStarred),'compact')
case 'filter':selectedSet=null;keptUnread=null;onlyStarred=val==='starred';onlyUnread=val==='unread';selected=listMail()[0]?.id;break
case 'clear':query='';if(view==='mail')selected=listMail()[0]?.id;break
case 'read':chooseMail(val);break
case 'related':if(account!=='all')account=mail.find(x=>x.id===+val)?.account||account;go('mail');folder=mail.find(x=>x.id===+val).box;chooseMail(val);break
case 'star':{let item=mail.find(x=>x.id===+val);item.star=!item.star;if((folder==='Starred'||onlyStarred)&&!item.star&&item===m){selected=listMail()[0]?.id;detail=false}break}
case 'unread':keptUnread=null;m.unread=!m.unread;if(onlyUnread&&!m.unread){selected=listMail()[0]?.id;detail=false}toast(m.unread?'Marked unread':'Marked as read');break
case 'move':{let prev=m.box,when=m.due;m.due=null;m.box=val;detail=false;selected=listMail()[0]?.id;toast('Moved to '+val,()=>{m.box=prev;if(when)arm(m,when);selected=m.id});break}
case 'more':return show('Message actions',(m.box==='Sent'?option('sampleReply','mail-plus','Receive a demo reply'):!m.out?(m.box==='Snoozed'?option('wake','alarm-clock-off','Unsnooze'):option('snooze','alarm-clock','Snooze'))+option('move:'+(m.box==='Spam'?'Inbox':'Spam'),'shield-alert',m.box==='Spam'?'Not spam':'Move to spam')+option('block','ban',blocked.has(m.who)?'Unblock sender':'Block sender'):'')+option('forward','forward','Forward')+option('contact:'+m.who,'book-user','View contact')+`<small>Label</small>`+labels.map((s,id)=>option('assign:'+id,'tag',s,id===m.label)).join(''),'compact')
case 'assign':m.label=+val;if(folder.startsWith('L')&&!listMail().includes(m)){selected=listMail()[0]?.id;detail=false}toast('Labeled '+labels[m.label]);break
case 'addLabel':return show('Create label',`<form id="labelForm">${field('Name','name','','text','required maxlength=25')}<div class="foot">${submit('Create label')}</div></form>`)
case 'photo':return show('Kyoto in spring',`<img class="wide" src="${asset('kyoto.webp')}" alt="Cherry blossoms along the river">`,'lightbox')
case 'compose':return compose()
case 'write':return compose({to:person(contact).email})
case 'reply':return compose(replyData())
case 'draft':if(useDeviceModel&&!m.sealed)return generateLocal('draft',m);return thinking('Finding the right words for '+p.name.split(' ')[0]+'…',()=>compose(replyData(true)))
case 'editDraft':return compose({to:m.recipient??p.email,...m,heading:'Edit draft'})
case 'forward':if(m.sealed)return toast('Open the encrypted body and copy the text you want to share');return compose({files:m.files,subject:'Fwd: '+m.subject,body:`\n\nForwarded message from ${p.name}\n${m.body}\n${m.extra||''}`})
case 'improve':return thinking('Giving your words a little polish…',()=>{
let box=$('textarea'),to=people.find(p=>p.email===$('[name=to]').value)
let body=box.value.trim().replace(/^hi [^,\n]+,\s*/i,'').replace(/\n+Jamie$/i,'').replace(/\bthx\b/gi,'Thank you').replace(/\bpls\b/gi,'please').replace(/ +/g,' ')
if(!body)body=`I wanted to follow up on ${$('[name=subject]').value||'our conversation'}. Do you have time to catch up this week?`
box.value=`Hi ${to?.name.split(' ')[0]||'there'},\n\n${body[0].toUpperCase()+body.slice(1)}${/[.?!]$/.test(body)?'':'.'}\n\n${me.name.split(' ')[0]}`
})
case 'saveDraft':if($('[name=to]').value&&!$('[name=to]').reportValidity())return;return saveMessage(true)
case 'newContact':return contactForm()
case 'editContact':return contactForm(person(contact))
case 'contact':if(view!=='contacts')go('contacts');contact=+val;detail=true;break
case 'favorite':
 if(favorites.has(contact)){
   favorites.delete(contact)
   if(folder==='fav'){detail=false;contact=people.find(contactMatches)?.id??contact}
 }else favorites.add(contact)
 break
case 'meet':return newEvent({who:contact,title:'Catch up with '+person(contact).name})
case 'calendarView':monthView=!monthView;break
case 'day':day=val;query='';monthView=false;break
case 'today':day=today;query='';break
case 'period':case 'month':query='';if(key==='period'&&!monthView)day=shift(day,+val*7);else{let first=date(monthStart(day));first.setMonth(first.getMonth()+Number(val));day=iso(first)}break
case 'dayEvent':return newEvent({day:val})
case 'newEvent':return newEvent()
case 'slot':return newEvent({day:val,start:hour+':00'})
case 'calLabel':return newEvent({label:+val})
case 'event':return newEvent(events.find(e=>e.id===+val))
case 'deleteEvent':if(eventData.series)return seriesDelete(eventData.id);{let e=events.find(e=>e.id===eventData.id);events=events.filter(x=>x!==e);toast('Event removed',()=>events.push(e));break}
case 'suggest':{let [title,when,start]=plans[m.id]||[m.subject,day,'10:00'];return newEvent(events.find(e=>e.source===m.id)||{title,day:when,start,who:m.who,source:m.id,label:m.label})}
case 'ai':conversation=[];return aiPanel()
case 'summary':return respond(view==='calendar'?'Plan my day':view==='contacts'?'Catch me up':'Summarize this message')
case 'free':return respond('Find free time')
}
render()
if(['pick','unread','star','assign','theme','handwriting','density','size','motion','privacy'].includes(key)&&$('.letter'))$('.letter').scrollTop=scrollPos||0
if(oldFocus===cmd&&oldFocus){
 const same=[...app.querySelectorAll('button')].find(el=>el.dataset.do===cmd)
 if(same)same.focus({preventScroll:true})
 else if(key==='read'&&mobile)$('[data-do=back]')?.focus({preventScroll:true})
}
if(key==='read'&&!mobile&&$('.mails')){
 const row=$('.mails .sel'), list=$('.mails')
 if(row&&row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop
 if(row&&row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight
}
}
function saveMessage(draft,deliverAt=0){
 const info=Object.fromEntries(new FormData($('#composeForm')))
 const {to,subject,body,cc,bcc}=info
 const first=(to||'').split(',')[0].trim()
 let target=people.find(p=>p.email.toLowerCase()===first.toLowerCase())
 if(!target&&to&&(!draft||/^[^@ ]+@[^@ ]+$/.test(to))){target={id:serial++,name:first.split('@')[0],email:first,role:'',phone:''};people.push(target)}
 if(composeData.id!=null)mail=mail.filter(m=>m.id!==composeData.id)
 const item={who:target?.id??9,id:serial++,account:info.sender||sendingAccount(),secure:!!info.secure,sealed:composeData.sealed,subject,body:composeData.sealed?'':body,cc,bcc,thread:composeData.thread,files:composeData.files||[],out:true,label:composeData.label||0,box:draft?'Drafts':deliverAt?'Scheduled':'Sent',stamp:'Just now',star:false,unread:false,recipient:to}
 close()
 if(!draft&&!deliverAt)return dispatch(item)
 mail.unshift(item)
 if(deliverAt)arm(item,deliverAt)
 openBox(item.box,item.id)
 toast(draft?'Draft saved':'Scheduled · '+timings(deliverAt))
}
document.addEventListener('submit',ev=>{
ev.preventDefault()
let f=ev.target,data=Object.fromEntries(new FormData(f))
if(extraSubmit(f,data))return
if(f.id==='composeForm')return startSend(f)
if(f.id==='napForm'){
 const ms=Date.parse(data.when)
 if(!(ms>Date.now()))return toast('Choose a future date and time')
 close();return snooze(current(),ms)
}
if(f.id==='findForm'){
 const terms=['from','subject','in'].filter(k=>data[k]?.trim()).map(k=>k+':"'+data[k].replaceAll('"','').trim()+'"')
 query=[...terms,data.status].filter(Boolean).join(' ')
 selectedSet=null;onlyUnread=false;onlyStarred=false;keptUnread=null;detail=false;selected=listMail()[0]?.id;close();render();return
}
if(f.id==='askForm')return respond(data.text)
if(f.id==='eventForm'){
let obj={...eventData,...data,label:+data.label,who:data.who===''?'':+data.who,duration:+data.duration}
if(!storeEvent(obj,data))return
go('calendar');day=obj.day;monthView=false;toast('Saved to calendar')
}
if(f.id==='contactForm'){
let id=f.dataset.id||serial++
if(person(id))Object.assign(person(id),data);else people.push({...data,id:+id})
go('contacts');contact=+id;detail=true;toast('Contact saved')
}
if(f.id==='labelForm'){labels.push(data.name);toast('Label created')}
close();render()
if(f.id==='eventForm'&&$('.timeline'))$('.timeline').scrollTop=Math.max(0,(Number(data.start.slice(0,2))-2)*76)
})
document.addEventListener('click',e=>{
let el=e.target.closest('[data-do]')
if(el)action(el.dataset.do)
else if(e.target.classList.contains('shade'))dismiss()
})
document.addEventListener('input',e=>{
if(modal==='writer'&&e.target.closest('#composeForm')){composeData.changed=true;composeData.sealed=null}
if(e.target.id!=='search')return
query=e.target.value;keptUnread=null;selectedSet=null
if(view==='mail')selected=listMail()[0]?.id
if(view==='contacts'&&!contactMatches(person(contact)))contact=people.find(contactMatches)?.id??contact
const temp=document.createElement('div')
temp.innerHTML=view==='calendar'?calendar():view==='mail'?inbox():directory()
$('.listhead').replaceWith(temp.querySelector('.listhead'))
if(view==='calendar'){
  $('.calendar>.days')?.remove()
  $('.calendar>.scroll,.calendar>.monthdays')?.remove()
  const cal=temp.querySelector('.calendar')
  cal.querySelector('.find')?.remove()
  while(cal.firstChild)$('.calendar').append(cal.firstChild)
  if($('.timeline'))$('.timeline').scrollTop=7.65*76
}else{
  if(view==='mail'){
    $('.batch,.quickfilters')?.replaceWith(temp.querySelector('.quickfilters'))
    for(const el of app.querySelectorAll('.quickfilters button:not(.tool)'))el.setAttribute('aria-pressed',String(el.classList.contains('active')))
  }
  $('.inbox .scroll').replaceWith(temp.querySelector('.scroll'))
  if(!narrow&&view==='mail')$('.reader').outerHTML=reader()
  if(!narrow&&view==='contacts'){
    $('.reader').outerHTML=personPage()
  }
}
const hint=$('.find .tool:not(.advanced):not(.oriFind),.find kbd')
if(hint)hint.outerHTML=query?tool('clear','x','Clear search'):'<kbd>/</kbd>' 
})
document.addEventListener('keydown',e=>{
if(Hub.shown())return
if(e.key==='Escape'){if(delivery)finishDelivery();else if(modal)dismiss();else if(query)action('clear');else if(narrow)action('back')}
if(modal&&e.key==='Tab'){
 const stops=[...panel.querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter(el=>el.getClientRects().length&&!el.disabled)
 if(stops.length&&e.shiftKey&&document.activeElement===stops[0]){e.preventDefault();stops.at(-1).focus()}
 else if(stops.length&&!e.shiftKey&&document.activeElement===stops.at(-1)){e.preventDefault();stops[0].focus()}
}
if(modal||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,textarea,select'))return
if(e.key==='/'){e.preventDefault();$('#search')?.focus()}
if(e.key.toLowerCase()==='c'){e.preventDefault();action(createAction()[0])}
})
window.addEventListener('resize',()=>{
 if(mobile!==(handset()||innerWidth<800)||document.body.classList.contains('compactLayout')!==compact())render()
})
if(view==='contacts')folder='all'
initExtras()
if(params.get('moment')==='free'){go('calendar');day='2026-04-12'}
if(params.get('theme')==='dark')dark=true
if(params.get('moment')==='quiet'){go('mail');folder='L3';selected=undefined}
if(params.get('moment')==='thinking'){go('mail');detail=true}
render()
if(params.get('moment')==='find')oriFinder()
if(params.get('moment')==='compose')compose()
if(params.get('moment')==='receive')queueMicrotask(()=>receive())
if(params.get('moment')==='send')queueMicrotask(()=>dispatch({id:serial++,out:true,recipient:person(0).email,who:0,subject:'A weekend in Kyoto',body:'Friday works for me! Shall we meet at the little tea shop?',label:2}))
if(params.get('moment')==='thinking')respond('Summarize this letter',true)

