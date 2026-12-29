// One simulated installation. Each member has an independent workspace.
// The review controls are fixtures only, never a production authorization boundary.
const desks=new Map()
let clientId=1
const contactsTemplate=structuredClone(people)
function homeContacts(p){
 const list=structuredClone(contactsTemplate)
 const jamie=list[9]
 for(const entry of list){
  const u=Hub.available().find(u=>u.name===entry.name)
  if(u)entry.email=Hub.address(u)
 }
 const other=list.findIndex(c=>c.name===p.name)
 if(other>=0&&other!==9)list[other]={...jamie,id:other,pic:9}
 list[9]={...jamie,email:Hub.address(p),name:p.name,pic:p.pic}
 return list
}
function identity(u){
 if(!u.auth)u.auth={id:'home',name:u.name,local:u.local,domain:Hub.dom(u.domain).name,otp:true,verified:true,member:u.id}
 return u.auth
}
function snapshotDesk(){
 desks.set(clientId,{people,mail,events,labels,accounts,alerts,rules,blocked,favorites,appTokens,otherDevices,notify,friend,account,day})
}
function deskFor(u){
 if(u.id===clientId)snapshotDesk()
 if(!desks.has(u.id)){
  desks.set(u.id,{people:homeContacts(u),mail:[],events:[],labels:['Personal','Work','Travel','Keepsakes'],
   accounts:[{id:'home',name:'Personal',email:Hub.address(u),signature:u.name}],alerts:[],rules:[],blocked:new Set(),favorites:new Set(),
   appTokens:[],otherDevices:[],notify:true,friend:'mochi',account:'all',day:today})
 }
 return desks.get(u.id)
}
function switchClient(u,night){
 const changed=clientId!==u.id
 clearTimeout(timer);notice.innerHTML='';undo=null;opened.clear()
 close();dark=night
 if(changed){
  snapshotDesk()
  const next=deskFor(u)
  clientId=u.id
  ;({people,mail,events,labels,accounts,alerts,rules,blocked,favorites,appTokens,otherDevices,notify,friend,account,day}=next)
  me=people[9];monthView=false;contact=0;conversation=[];foldersOpen=false;selectedSet=null
  if(channel)channel.close()
  channel=null;pendingSync=null;peerCount=0;systemAlerts=false;useDeviceModel=false
 }
 activeUser=candidate=identity(u)
 Object.assign(server,{host:Hub.config().host,domain:activeUser.domain})
 if(changed)go('mail')
 const fresh=mail.find(m=>m.waiting&&m.box==='Inbox')
 if(fresh){
  mail.forEach(m=>delete m.waiting)
  account='all';openBox('Inbox',fresh.id)
  fly(fresh,true,()=>{chooseMail(fresh.id);render();toast('A letter has arrived')})
 }else render()
 if(changed)mail.filter(m=>m.due).forEach(m=>arm(m,m.due))
}
function welcomeMember(){
 show('Your mailbox is ready',callout(me.name,me.email)+
 '<p class="explain">Your demo inbox is ready to use. Write to Hana or add your first event. Only example addresses on this device receive mail.</p>'+
 option('firstLetter','mail','Write to Hana')+option('close','inbox','Explore my inbox'))
}
function resolved(list){
 return [...new Set(addresses(list).map(a=>Hub.resolveRecipient(a)?.id).filter(Boolean))].map(Hub.person)
}
function deliverRemote(item){
 const sender=accounts.find(a=>a.id===item.account)
 if(!sender)return 0
 let n=0
 const recipients=resolved([item.recipient,item.cc,item.bcc].join(','))
 item.destinations=[]
 for(const u of recipients){
  if(u.id===clientId&&addresses([item.recipient,item.cc,item.bcc].join(',')).includes(sender.email)&&sender.id==='home')continue
  const target=deskFor(u)
  if(u.id===clientId&&addresses([item.recipient,item.cc,item.bcc].join(',')).includes(Hub.address(u)))continue
  if(u.used>=u.limit)continue
  const from=target.people.find(p=>p.email===sender.email)||{id:serial++,email:sender.email,name:me.name,phone:'',role:'Correspondent',pic:me.pic}
  if(!target.people.includes(from))target.people.push(from)
  const copy={...item,who:from.id,id:serial++,account:'home',out:false,bcc:'',star:false,box:target.blocked.has(from.id)?'Spam':'Inbox',localCopy:item.id,unread:true,waiting:u.id!==clientId,thread:item.thread??item.id}
  delete copy.destinations
  applyRules(copy,target.rules,target.people);target.mail.unshift(copy)
  if(target.notify&&copy.box==='Inbox')target.alerts.unshift({mid:copy.id,title:from.name+' · '+copy.subject})
  item.destinations.push(u.id);n++
  Hub.arrival(u.domain,Hub.me().domain)
 }
 if(n&&current()===item)render()
 return n
}
function undoRemote(id){
 for(const [uid,store] of desks){
  if(uid===clientId)continue
  const removed=store.mail.filter(x=>x.localCopy===id).map(x=>x.id)
  store.mail=store.mail.filter(x=>!removed.includes(x.id))
  store.alerts=store.alerts.filter(x=>!removed.includes(x.mid))
 }
}
function acceptInbound(user,from,l){
 const d=deskFor(user)
 const author=d.people.find(p=>p.email===Hub.address(from))||{id:serial++,email:Hub.address(from),name:from.name,pic:from.pic,phone:'',role:''}
 if(!d.people.includes(author))d.people.push(author)
 const m={id:serial++,box:l.junk||d.blocked.has(author.id)?'Spam':'Inbox',subject:l.subject,body:l.body,who:author.id,unread:true,label:0,stamp:'Just now',account:'home',waiting:true}
 applyRules(m,d.rules,d.people);d.mail.unshift(m)
 if(d.notify&&m.box==='Inbox')d.alerts.unshift({mid:m.id,title:author.name+' · '+l.subject})
}
function sendProblem(raw){
 if(!Hub.config().online)return 'The vault is offline. Save a draft or reconnect in Installation.'
 for(const address of addresses(raw)){
  if(!Hub.exists(address.split('@')[1]))continue
  const u=Hub.resolveRecipient(address)
  if(!u)return 'This local address is unavailable. Check the address or save a draft.'
  if(u.used>=u.limit)return 'The destination is full. Save a draft and retry later.'
 }
 return ''
}
function reviewPeople(){
 show('Switch demo user',callout('Review a different device','Each member has a separate sample mailbox, calendar and contacts.','tsuru')+
 Hub.available().map(u=>btn('member:'+u.id,avatar({id:u.pic},38)+`<span><strong>${esc(u.name)}</strong><small>${esc(Hub.address(u))}</small><small>${Hub.roles[u.role]}</small></span>`+(clientId===u.id?ic('check'):''),'result')).join(''))
}
function profilePanel(){
 show('Your workspace',callout(me.name,me.email+' · '+Hub.role())+
 (Hub.admin()?option('office:overview','shield-check','Admin console'):'')+
 option('personas','users-round','Switch demo user')+option('office:personal','tag','My addresses')+
 option('office:devices','lock-keyhole','Devices & keys')+option('settings','settings','Settings')+
 option('platforms',platformIcon(platform),'Platform · '+platforms[platform])+option('tour','sparkles','Review the animations')+
 option('signOut','circle-user-round','Sign out'))
}
function motionTour(){
 show('Paper moments',callout('Ori & friends','Choose a scene to explore. Use sample data only.','tsuru')+
 option('companions','sparkles','Meet the paper friends')+option('tourThinking','sparkles','Watch Ori think')+
 option('tourDeparture','send','Preview a folding letter')+option('receive','mail-plus','Receive a demo letter')+
 option('tourSeasons','calendar-days','Seasonal illustrations')+option('folder:L3','tag','Keepsakes')+
 option('profile','chevron-left','Your workspace'))
}
function portalAction(k,v){
 switch(k){
 case 'member':Hub.switchTo(+v);break
 case 'office':close();Hub.open(v);break
 case 'profile':profilePanel();break
 case 'personas':reviewPeople();break
 case 'firstLetter':compose({to:'hana@inkfold.example'});break
 case 'tour':motionTour();break
 case 'tourThinking':close();thinking('Looking for a quiet moment…',motionTour);break
 case 'tourDeparture':close();fly({who:0,subject:'A weekend in Kyoto',body:'Friday works for me. See you by the river!'},false,motionTour);break
 case 'tourSeasons':case 'postcard':{
  const names=['Spring','Summer','Autumn','Dusk','Night'],i=+v||0
  show('Ori through the seasons',`<div class="season">${scene(names[i].toLowerCase(),names[i])}</div>`+names.map((n,j)=>option('postcard:'+j,'calendar-days',n,i===j)).join('')+option('tour','chevron-left','Paper moments'))
  break
 }
 default:return false
 }
 return true
}
people=homeContacts(Hub.me());me=people[9];activeUser=candidate=identity(Hub.me())
accounts[0].email=me.email
server.host=Hub.config().host;server.domain=activeUser.domain
render()
