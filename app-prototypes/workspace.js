// Shared, session-only demo state. No credentials or outbound mail.
let accounts=[
 {id:'home',name:'Personal',email:'jamie.rivera@example.com',signature:'Warmly,\nJamie'},
 {id:'work',name:'Studio',email:'studio@example.com',signature:'Jamie Rivera\nDesign · Studio'}
]
let account='all',rules=[],alerts=[],notify=true,systemAlerts=false
const accountName=id=>accounts.find(a=>a.id===id)?.name||'All inboxes'
const sendingAccount=()=>account==='all'?'home':account
const inAccount=m=>account==='all'||m.account===account
const flag=(id,text,on=false)=>`<label class="flag"><input type="checkbox" name="${id}" ${on?'checked':''}>${esc(text)}</label>`
const callout=(headline,desc,key='ori')=>`<div class="callout">${key==='ori'?ori():paper(key)}<div><strong>${esc(headline)}</strong><small>${esc(desc)}</small></div></div>`
function prepareMailbox(){
 mail.forEach(m=>{m.account=m.label===1?'work':'home'})
 mail[3].invite={title:'Launch review',day:'2026-04-09',start:'14:30',duration:30}
 mail[1].files=[new File(['Onboarding review\nKeep the introduction short.'], 'Review notes.txt',{type:'text/plain'})]
 alerts=[{mid:3,title:'Invitation · Launch review'},{mid:1,title:'Leo Bennett · Design review notes'}]
}
function settingsLinks(){
 return option('securityCenter','shield-check','Account & security')+`<div class="prefs">${[['accounts','mail','Accounts'],['rules','list-filter','Mail rules'],['signature','pen-line','Signatures'],['privacyLab','lock-keyhole','Encryption'],['alerts','mail-check','Notifications'],['devices','smartphone','Devices & sync'],['contactData','book-user','Contacts'],['oriFind','sparkles','Find with Ori']].map(([key,icon,title])=>option(key,icon,title)).join('')}</div>`
}
function accountPanel(){
 const rows=[{id:'all',name:'All inboxes',email:'Unified inbox'},...accounts].map(a=>
  btn('useAccount:'+a.id,`<i class="badge">${ic(a.id==='all'?'inbox':'mail')}</i><span><strong>${esc(a.name)}</strong><small>${esc(a.email)}</small></span><b>${mail.filter(m=>(a.id==='all'||m.account===a.id)&&m.box==='Inbox'&&m.unread).length}</b>${a.id===account?ic('check'):''}`,'result '+(a.id===account?'picked':''))).join('')
 show('Mail accounts',rows+option('securityCenter','shield-check','Account & security')+option('addAccount','plus','Add a demo account')+option('signature','pen-line','Manage signatures')+option('devices','smartphone','Devices & sync'))
}
function signaturePanel(id=sendingAccount()){
 const a=accounts.find(x=>x.id===id)
 show('Signatures',`<form id="signatureForm">${select('Account','sender',accounts.map(a=>[a.id,a.name]),id)}<label>Signature<textarea name="signature" rows="4" maxlength="1000">${esc(a.signature)}</textarea></label>${flag('automatic','Add to new messages',a.automatic)}<div class="foot">${submit('Save signature')}</div></form>`)
}
function senderSelect(data){
 return select('From','sender',accounts.map(a=>[a.id,a.email]),data.account||sendingAccount())
}
function letterMeta(m){
 return `<div class="letterMeta">${ic(m.sealed?'lock-keyhole':'mail',14)}${esc(accountName(m.account))}${m.sealed?' · Encrypted body':''}${messageSecurity(m)}</div>`
}
function plainText(text=''){return text.replace(/(\*\*|__|~~|\*)/g,'')}
function richBody(text=''){
 const markup=esc(text).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/__([^_\n]+)__/g,'<u>$1</u>').replace(/\*([^*\n]+)\*/g,'<em>$1</em>').replace(/~~([^~\n]+)~~/g,'<s>$1</s>')
 return `<p>${markup}</p>`
}
function editorBody(data){
 const a=accounts.find(x=>x.id===(data.account||sendingAccount()))
 const sig=a?.automatic&&a.signature&&data.body==null?'\n\n'+a.signature:''
 composeData.autoSig=sig
 const tools=[['bold','<b>B</b>','Bold'],['italic','<i>I</i>','Italic'],['underline','<u>U</u>','Underline'],['strike','<s>S</s>','Strikethrough'],['bullet',ic('list',17),'Bullet list'],['sign',ic('pen-line',17),'Insert signature'],['preview',ic('eye',17),'Preview formatting']]
 return `<div class="editor"><div class="formats">${tools.map(([k,t,name])=>btn('format:'+k,t,'',name)).join('')}</div><textarea aria-label="Message" name="body" rows="5" placeholder="Write a message…" required>${esc(data.body??sig)}</textarea><div class="preview copy" hidden></div></div><div class="sealBar">${flag('secure','Encrypt body',data.secure)}${btn('securityInfo',ic('circle-help',17),'tool','About encryption')}</div><small id="sealInfo" ${data.secure?'':'hidden'}>Local simulation. Only the body is sealed on send. Addresses, subject, files and drafts stay readable. Use sample data.</small>`
}
function formatText(key){
 const box=$('#composeForm textarea'),out=$('.preview'),button=$('[data-do="format:preview"]')
 if(key==='preview'||!out.hidden){
  out.hidden=!out.hidden;box.hidden=!out.hidden
  out.innerHTML=richBody(box.value||'Nothing to preview yet.')
  button.setAttribute('aria-pressed',String(!out.hidden))
  if(key==='preview')return
 }
 const [i,j]=[box.selectionStart,box.selectionEnd],selectedText=box.value.slice(i,j)
 const token={bold:'**',italic:'*',strike:'~~',underline:'__'}[key]
 let value
 if(key==='sign'){
  const a=accounts.find(x=>x.id===$('[name=sender]').value)
  if(!a?.signature)return toast('Add a signature in Settings first.')
  value=(box.value.slice(0,i)?'\n\n':'')+a.signature
 }else if(key==='bullet')value=(selectedText||'List item').split('\n').map(l=>'• '+l).join('\n')
 else value=token+(selectedText||'Text')+token
 box.setRangeText(value,i,j,'end')
 if(token)box.setSelectionRange(i+token.length,i+value.length-token.length)
 box.focus();box.dispatchEvent(new Event('input',{bubbles:true}))
}
document.addEventListener('change',e=>{
 const t=e.target
 if(t.name==='secure')$('#sealInfo').hidden=!t.checked
 if(t.name==='sender'&&t.form?.id==='signatureForm')signaturePanel(t.value)
 if(t.name==='sender'&&t.form?.id==='composeForm'){
  const a=accounts.find(x=>x.id===t.value),box=$('#composeForm textarea')
  if(composeData.autoSig&&box.value.endsWith(composeData.autoSig))box.value=box.value.slice(0,-composeData.autoSig.length)
  composeData.autoSig=a.automatic&&a.signature?'\n\n'+a.signature:''
  box.value+=composeData.autoSig
  if(!$('.preview').hidden)$('.preview').innerHTML=richBody(box.value)
 }
 if(t.name==='repeat')$('.repeatCount').hidden=t.value==='once'
 if(t.name==='who'&&t.form?.id==='eventForm'){
  const guest=t.form.elements.invite
  guest.disabled=t.value==='';if(guest.disabled)guest.checked=false
 }
})
// Both ends of the encrypted conversation are simulated in this tab.
// Each address has a local RSA key pair. Each body has a new AES key.
const keyrings=new Map(),opened=new Map()
function addressKeys(addr){
 if(!keyrings.has(addr))keyrings.set(addr,crypto.subtle.generateKey({name:'RSA-OAEP',hash:'SHA-256',modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},false,['wrapKey','unwrapKey']))
 return keyrings.get(addr)
}
function addresses(str){return str.toLowerCase().split(',').map(s=>s.trim()).filter(Boolean)}
async function sealMessage(form){
 if(!globalThis.crypto?.subtle)return toast('Encryption needs a secure browser context.')
 const msg=Object.fromEntries(new FormData(form)),sender=accounts.find(a=>a.id===msg.sender)
 const unique=[...new Set([sender.email,...addresses([msg.to,msg.cc,msg.bcc].join(',')),...resolved([msg.to,msg.cc,msg.bcc].join(',')).map(Hub.address)])]
 if(unique.length>12)return toast('Use up to 11 demo recipients for encryption.')
 const state=composeData,button=form.querySelector('[type=submit]')
 button.disabled=true;button.textContent='Sealing…'
 try{
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt'])
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(msg.body))
  const envelopes=new Map()
  for(const addr of unique)envelopes.set(addr,await crypto.subtle.wrapKey('raw',key,(await addressKeys(addr)).publicKey,'RSA-OAEP'))
  if(!form.isConnected||composeData!==state)return
  if(JSON.stringify(msg)!==JSON.stringify(Object.fromEntries(new FormData(form))))return toast('The draft changed. Send again.')
  state.sealed={iv,cipher,envelopes}
  startSend(form)
 }catch{toast('Could not seal this message. Nothing sent.')}
 finally{button.disabled=false;button.innerHTML=ic('send',17)+($('.schedule')?.hidden?'Send':'Schedule')}
}
async function decryptBody(m){
 const addr=accounts.find(a=>a.id===m.account).email
 const {iv,cipher,envelopes}=m.sealed
 const key=await crypto.subtle.unwrapKey('raw',envelopes.get(addr),(await addressKeys(addr)).privateKey,'RSA-OAEP','AES-GCM',false,['decrypt'])
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher))
}
async function openSealed(m){
 if(!m?.sealed)return
 try{
  const body=await decryptBody(m)
  if(current()!==m)return
  opened.set(m.id,body);render()
 }catch{toast('This demo identity cannot open the message.')}
}
function lockedLetter(m){
 return opened.has(m.id)?richBody(opened.get(m.id))+btn('relock','Lock again','secondary'):callout('Sealed with a local key','Demo encryption · Body only','kura')+btn('unseal',ic('lock-keyhole',16)+'Open encrypted letter','primary')
}
function privacyPanel(){
 show('Encrypted mail',callout('A private letter','Try the local encryption demo.','kura')+
 `<p class="explain">Choose Encrypt body when writing to another demo account. Switch inboxes and open the sealed letter with its recipient key.</p><p class="explain">Web Crypto uses AES-GCM for the body and RSA-OAEP for each key envelope. Both endpoints live in this tab. This demo cannot verify external identities or provide real end-to-end delivery.</p>`+
 option('secureCompose','lock-keyhole','Write a sealed letter')+option('accounts','mail','Switch inbox'))
}


function rulesPanel(){
 const list=rules.map(r=>btn('rule:'+r.id,`<i class="badge">${ic('list-filter')}</i><span><strong>${esc(r.name)}</strong><small>${esc(r.match)} · ${r.active?'On':'Off'}</small></span>${ic('chevron-right')}`,'result')).join('')
 show('Mail rules',(list||callout('Sort new mail automatically','Choose a sender or phrase and tell Ori where the letters belong.','pip'))+option('rule','plus','Create rule'))
}
function ruleEditor(id){
 const r=rules.find(r=>r.id===+id)||{active:true}
 show(r.id?'Edit rule':'New mail rule',`<form id="ruleForm" data-id="${r.id||''}">${field('Rule name','name',r.name,'text','required maxlength=60 placeholder="Travel plans"')}${select('Match','by',[['from','Sender contains'],['subject','Subject contains'],['body','Message contains']],r.by)}${field('Contains','match',r.match,'text','required placeholder="hana" maxlength=100')}${select('Then','effect',[['star','Star it'],['read','Mark as read'],['archive','Archive it'],['trash','Move to trash'],...labels.map((t,i)=>['L'+i,'Label · '+t])],r.effect)}${flag('active','Enable for incoming mail',r.active)}${flag('existing','Also apply to this inbox now')}<div class="foot">${r.id?btn('deleteRule:'+r.id,'Delete','danger'):''}${submit('Save rule')}</div></form>`)
}
function applyRules(m,list=rules,book=people){
 if(m.box!=='Inbox')return
 for(const r of list){
  if(!r.active||r.account!=='all'&&r.account!==m.account)continue
  const p=book.find(p=>p.id===m.who),value=r.by==='from'?p.name+' '+p.email:m[r.by]
  if(!value?.toLowerCase().includes(r.match.toLowerCase()))continue
  if(r.effect==='star')m.star=true
  if(r.effect==='read')m.unread=false
  if(r.effect==='archive')m.box='Archive'
  if(r.effect==='trash')m.box='Trash'
  if(r.effect.startsWith('L'))m.label=+r.effect.slice(1)
 }
}
function recordAlert(m){
 if(!notify||m.box!=='Inbox')return
 alerts.unshift({mid:m.id,title:person(m.who).name+' · '+(m.subject||'New letter')})
 if(systemAlerts&&globalThis.Notification?.permission==='granted'){
  try{new Notification('Inkfoldmail',{body:'A new demo letter arrived.',icon:asset('mark.svg')})}catch{systemAlerts=false}
 }
}
function deliverLocal(m){
 const sender=accounts.find(a=>a.id===m.account)
 const dest=addresses([m.recipient,m.cc,m.bcc].join(','))
 let count=0
 for(const a of accounts.filter(a=>dest.includes(a.email))){
  let p=people.find(p=>p.email===sender.email)
  if(!p){p={id:serial++,name:sender.name,email:sender.email,role:'Demo account',phone:''};people.push(p)}
  const copy={...m,id:serial++,account:a.id,who:p.id,localCopy:m.id,out:false,bcc:'',unread:true,box:'Inbox',star:false}
  applyRules(copy);mail.unshift(copy);recordAlert(copy);count++
 }
 return count+deliverRemote(m)
}
function alertsPanel(){
 const rows=alerts.filter(a=>mail.some(m=>m.id===a.mid))
 show('Notifications',callout(notify?'In-app alerts on':'In-app alerts off','Sample delivery and calendar updates.','luna')+
 option('notify','mail-check','In-app alerts',notify)+option('push','smartphone','Browser notifications',systemAlerts)+option('demoPush','eye','Preview a notification')+
 `<h3 class="miniTitle">Recent</h3>`+rows.map(a=>btn('related:'+a.mid,ic('mail')+esc(hidePreviews?'New letter':a.title),'option')).join('')+
 (rows.length?option('clearAlerts','check-check','Clear notifications'):'<small>No new activity.</small>'))
}
async function permission(){
 if(systemAlerts){systemAlerts=false;return alertsPanel()}
 try{
  if(!globalThis.Notification)throw Error()
  systemAlerts=await Notification.requestPermission()==='granted'
  alertsPanel();if(!systemAlerts)toast('Notifications are blocked in this browser.')
 }catch{toast('Use the in-app preview on this device.')}
}
// Explicit demo transfer between tabs on this origin. No cloud or background account.
let channel=null, pendingSync=null,lastSync='',peerCount=0
function devicesPanel(){
 show('Devices & sync',callout(platforms[platform]+' · This session',lastSync||'Mail, calendar and contacts are stored in memory.','tsuru')+
 `<p class="explain">To try sync, open a second layout on the same site in another tab. Enable tab sharing in both, then send a snapshot. Review it before replacing the other tab’s demo data.</p><small>Sealed messages and attachments stay on this device. Use sample data only.</small>`+
 option('connect','wifi','Enable tab sharing',!!channel)+(channel?option('syncNow','refresh-cw','Send to connected tabs ('+peerCount+')'):'')+
 (pendingSync?option('syncAccept','download','Replace demo with '+pendingSync.platform+' snapshot')+option('syncDecline','x','Discard snapshot'):'')+option('platforms','monitor','Switch platform')+option('install','smartphone','Install & offline access'))
}
function connect(){
 if(channel){channel.close();channel=null;peerCount=0;pendingSync=null;return devicesPanel()}
 try{
  channel=new BroadcastChannel('inkfold-demo-'+location.pathname+'-'+me.email)
  channel.onmessage=({data})=>{
   if(data.type==='hello'){peerCount++;channel.postMessage({type:'ready'})}
   if(data.type==='ready')peerCount++
   if(data.type==='snapshot'){
    pendingSync=data
    toast('Snapshot ready in Devices & sync')
   }
   if($('[data-do=connect]'))devicesPanel()
  }
  channel.postMessage({type:'hello'})
  devicesPanel()
 }catch{toast('Tab sharing needs a supported browser origin.')}
}
function sendSnapshot(){
 if(!channel)return
 if(!peerCount)return toast('Enable sharing in a second tab first.')
 channel.postMessage({type:'snapshot',platform:platforms[platform],accounts,rules,mail:mail.filter(m=>!m.sealed).map(m=>({...m,files:[]})),events,labels,people,serial,favorites:[...favorites]})
 lastSync='Snapshot sent · '+new Date().toLocaleTimeString();devicesPanel()
}
function acceptSnapshot(){
 if(!pendingSync)return
 const d=pendingSync
 accounts=d.accounts;rules=d.rules;events=d.events;labels=d.labels;serial=d.serial;mail=d.mail
 Object.assign(me,d.people[9]);people=d.people;people[9]=me
 favorites.clear();d.favorites.forEach(n=>favorites.add(n))
 alerts=[];account='all';contact=0;pendingSync=null;opened.clear()
 lastSync='Received from '+d.platform
 close();openBox('Inbox');toast(lastSync)
 mail.filter(m=>m.due).forEach(m=>arm(m,m.due))
}
let installPrompt
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
function installPanel(){
 show('Install & offline access',callout('Inkfoldmail on '+platforms[platform],'Install the web app on supported devices.','tsuru')+
 '<p class="explain">Open this prototype over HTTPS or localhost. Enable offline access, then use Install app or your browser’s Add to Home Screen command. This saves the interface and sample assets. It does not save changes to your mailbox.</p>'+
 option('cacheApp','download','Enable offline access')+option('installApp','smartphone','Install app'))
}
async function offlineAccess(){
 try{
  if(location.protocol==='file:'||!navigator.serviceWorker)throw Error()
  await navigator.serviceWorker.register('./offline.js',{scope:'./'})
  await navigator.serviceWorker.ready
  toast('Offline access enabled')
 }catch{toast('Open the app over HTTPS or localhost to enable offline access.')}
}
function initExtras(){
 if(params.get('start'))queueMicrotask(()=>{
  const start=params.get('start')
  authScreen(['register','setup','recover'].includes(start)?start:'login')
 })
}


function eventExtras(e){
 return (e.series?'<small>Editing this occurrence. To start a new series, choose a repeat interval.</small>':'')+
 select('Repeat','repeat',[['once','Does not repeat'],['day','Daily'],['week','Weekly'],['month','Monthly']],'once')+
 `<div class="repeatCount" hidden>${field('Occurrences','count',4,'number','min=2 max=36 required')}</div>${flag('invite','Send demo invitation to guest').replace('type="checkbox"',e.who===''?'type="checkbox" disabled':'type="checkbox"')}`
}
function storeEvent(obj,data){
 const {repeat,count,invite}=data
 delete obj.repeat;delete obj.count;delete obj.invite
 if(obj.id==null){obj.id=serial++;events.push(obj)}
 else Object.assign(events.find(e=>e.id===obj.id),obj)
 if(repeat&&repeat!=='once'){
  const series=serial++
  events.find(e=>e.id===obj.id).series=series
  for(let i=1;i<Math.min(36,+count);i++){
   let d=shift(obj.day,i*(repeat==='week'?7:1))
   if(repeat==='month'){
    const a=date(obj.day),desired=a.getDate()
    a.setDate(1);a.setMonth(a.getMonth()+i)
    const end=new Date(a.getFullYear(),a.getMonth()+1,0).getDate()
    a.setDate(Math.min(end,desired));d=iso(a)
   }
   events.push({...obj,series,id:serial++,day:d,source:undefined})
  }
 }
 if(invite&&obj.who!==''){
  const guest=person(obj.who),recipient=guest.email
  const item={id:serial++,account:sendingAccount(),recipient,who:guest.id,subject:'Invitation · '+obj.title,
   invite:{title:obj.title,day:obj.day,start:obj.start,duration:obj.duration,repeat,count},label:obj.label,stamp:'Just now',box:'Sent',out:true,
   body:fmt(obj.day)+' · '+time(obj.start)+' · '+obj.duration+' min'+(repeat!=='once'?' · Every '+repeat+' × '+count:'')}
  mail.unshift(item);deliverLocal(item)
 }
 return true
}
function seriesDelete(id){
 show('Delete recurring event',option('removeOne:'+id,'calendar','Only this occurrence')+option('removeAll:'+id,'trash-2','Entire series'))
}
function inviteCard(m){
 const e=m.invite
 return `<div class="invitation">${ic('calendar-days',21)}<div><strong>${esc(e.title)}</strong><small>${fmt(e.day)} · ${time(e.start)} · ${e.duration} min</small>${m.out?'<small>Demo invitation sent</small>':`<div class="choices">${['Yes','Maybe','No'].map(v=>btn('rsvp:'+v,v,m.rsvp===v?'primary':'secondary')).join('')}</div>`}</div></div>`
}
function contactData(){
 show('Contacts & transfer',`<form id="transferForm">${callout('Your address book','Import contacts or download a copy as a CSV.','pip')}<label>Paste names and email addresses<textarea name="rows" rows="4" placeholder="Jordan Park, jordan@example.com" required></textarea></label><input id="csv" type="file" accept=".csv,text/csv" aria-label="Choose CSV file"><div class="foot">${btn('exportCSV','Export CSV','secondary')}${submit('Import')}</div></form>`)
 $('#csv').onchange=async e=>{const file=e.target.files[0];if(file&&file.size<=1000000)e.target.form.elements.rows.value=await file.text();else toast('Choose a CSV under 1 MB.')}
}
function exportCSV(){
 const quote=v=>'"'+String(v||'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
 const body=['Name,Email,Phone,Role',...people.filter(p=>!p.removed).map(p=>[p.name,p.email,p.phone,p.role].map(quote).join(','))].join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/csv'}));a.download='inkfoldmail-contacts.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function importCSV(text){
 let count=0
 for(const row of text.split(/\r?\n/).slice(0,1000)){
  const [name,email,phone='',role='']=row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(s=>s.trim().replace(/^"|"$/g,'').replaceAll('""','"').replace(/^'(?=[=+@-])/,''))
  if(!name||!email||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))continue
  const p=people.find(p=>p.email.toLowerCase()===email.toLowerCase())
  if(p&&!p.removed)continue
  if(p)Object.assign(p,{removed:false,name,email,phone,role})
  else people.push({id:serial++,name,email,phone,role})
  count++
 }
 if(!count)return toast('No new contacts. Use name, email on each line.')
 close();go('contacts');contact=people.find(contactMatches)?.id??9;render();toast(count+' imported')
}
function extraSubmit(form,d){
 if(form.id==='accessForm'){submitAccess(d);return true}
 if(form.id==='serverForm'){
  if(saveServer(d))action('serverStatus');else toast('Use a valid mail host and domain.')
  return true
 }
 if(form.id==='tokenForm'){
  appTokens.push(d.name)
  show('Demo app password',callout('Example only','demo-inkfold-not-a-password','kura')+option('sessions','check','Done'))
  return true
 }
 switch(form.id){
 case 'accountForm':{
  const email=d.email.trim().toLowerCase()
  if(Hub.exists(email.split('@')[1])||accounts.some(a=>a.email===email))return toast('That address is already connected.')||true
  account='box'+serial++
  accounts.push({id:account,email,name:d.name.trim()||email,signature:''})
  close();openBox('Inbox');toast('Demo account added');break
 }
 case 'signatureForm':Object.assign(accounts.find(a=>a.id===d.sender),{signature:d.signature,automatic:!!d.automatic});close();toast('Signature saved');break
 case 'ruleForm':{
  const old=rules.find(r=>r.id===+form.dataset.id)
  if(!d.match.trim())return toast('Enter a sender or phrase.')||true
  const rule={id:old?.id||serial++,name:d.name,by:d.by,match:d.match.trim(),effect:d.effect,active:!!d.active,account:old?.account||account}
  if(old)Object.assign(old,rule);else rules.push(rule)
  if(d.existing)mail.filter(inAccount).forEach(m=>applyRules(m,[rule]))
  selected=listMail()[0]?.id;render();rulesPanel();break
 }
 case 'transferForm':importCSV(d.rows);break
 case 'oriSearch':searchWithOri(d.question);break
 default:return false
 }
 return true
}
function extraAction(key,val,m){
 if(accessAction(key,val,m))return true
 switch(key){
 case 'accounts':accountPanel();break
 case 'useAccount':account=val;opened.clear();close();openBox('Inbox');break
 case 'addAccount':show('Add demo account',`<form id="accountForm">${field('Account name','name','','text','required maxlength=30 placeholder="Family"')}${field('Email address','email','','email','required placeholder="family@example.com"')}<small>Local inbox only. No sign-in credentials or external connection.</small><div class="foot">${submit('Add account')}</div></form>`);break
 case 'signature':signaturePanel();break
 case 'format':formatText(val);break
 case 'securityInfo':$('#sealInfo').hidden=!$('#sealInfo').hidden;break
 case 'privacyLab':privacyPanel();break
 case 'secureCompose':compose({secure:true,to:accounts.find(a=>a.id!==sendingAccount())?.email||(clientId===2?'jamie@inkfold.example':'hana@inkfold.example')});break
 case 'unseal':openSealed(m);break
 case 'relock':opened.delete(m.id);render();break
 case 'rules':rulesPanel();break
 case 'rule':ruleEditor(val);break
 case 'deleteRule':rules=rules.filter(r=>r.id!==+val);rulesPanel();break
 case 'devices':devicesPanel();break
 case 'connect':connect();break
 case 'syncNow':sendSnapshot();break
 case 'syncAccept':acceptSnapshot();break
 case 'syncDecline':pendingSync=null;devicesPanel();break
 case 'install':installPanel();break
 case 'cacheApp':offlineAccess();break
 case 'installApp':if(installPrompt){installPrompt.prompt();installPrompt=null}else toast('Use your browser’s Install or Add to Home Screen command.');break
 case 'alerts':alertsPanel();break
 case 'notify':notify=!notify;alertsPanel();break
 case 'push':permission();break
 case 'clearAlerts':alerts=[];alertsPanel();break
 case 'demoPush':show('Notification preview',callout('Inkfoldmail · Now',hidePreviews?'A new letter arrived':mail.find(inAccount)?.subject||'A new letter arrived')+(mail.some(inAccount)?option('related:'+mail.find(inAccount).id,'mail-open','Open letter'):'')+option('alerts','chevron-left','Notifications'));break
 case 'removeOne':case 'removeAll':{
  const old=events,series=events.find(e=>e.id===+val).series
  events=events.filter(e=>key==='removeOne'?e.id!==+val:e.series!==series)
  close();render();toast('Removed from calendar',()=>{events=old});break
 }
 case 'rsvp':{
  m.rsvp=val;events=events.filter(e=>e.invitation!==m.id)
  if(val!=='No')storeEvent({...m.invite,title:(val==='Maybe'?'Tentative · ':'')+m.invite.title,invitation:m.id,who:m.who,label:m.label},m.invite)
  render();toast(val==='No'?'Invitation declined':'Added to calendar');break
 }
 case 'contactData':contactData();break
 case 'exportCSV':exportCSV();break
 case 'removeContact':{
  const p=person(val)
  if(!p||p.id===9)break
  p.removed=true;close();go('contacts');contact=people.find(contactMatches)?.id??9
  render();toast('Removed from contacts',()=>{p.removed=false;contact=p.id});break
 }
 case 'oriBrain':aiPreferences();break
 case 'modelToggle':useDeviceModel=!useDeviceModel;aiPreferences();break
 case 'oriFind':oriFinder(query);break
 case 'oriExample':searchWithOri(searchExamples[+val]);break
 case 'oriOpen':close();action('related:'+val);break
 case 'oriSummary':localSummary();break
 default:return false
 }
 return true
}
