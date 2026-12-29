'use strict'
// The queue, quarantine and delivery history share message IDs. Sender and
// recipient strings in historical events are snapshots, even after a rename.
const mailPages={
 queue:['Mail queues','inbox'],delivery:['Delivery logs','file-text'],quarantine:['Spam quarantine','shield-alert'],
 aliases:['Aliases','tag'],forwarding:['Forwarding','forward'],health:['Server health','pulse']
}
// Mailbox and mail-flow screens share the selected hosted domain.
let scopeId=0, mailFilter='', mailQuery='', autoHealth=false
const inScope=item=>!scopeId||item.domain===scopeId
const scopeSelect=()=>delegated?pinnedDomain():selectBox('scopeId',[[0,'All domains'],...domainChoices()],scopeId,'Hosted domain')
const domainInUse=id=>data.users.some(u=>u.domain===id)||[...data.aliases,...data.queue,...data.quarantine].some(a=>a.domain===id)
const scopedUsers=()=>data.users.filter(inScope)
function mailSamples(){
 const rows=[
  [4812,1,'Project update','hana@inkfold.example','ed@studio.example','Deferred','09:41','451 · Temporary recipient server error',2],
  [4811,2,'April invoice','leo@northwind.example','fin@studio.example','Queued','09:39','Waiting for the next delivery cycle',0],
  [4810,1,'Print samples','jamie@inkfold.example','ria@press.example','Held','09:35','Paused by an administrator',1],
  [4809,2,'Travel notes','claire@northwind.example','kai@post.example','Deferred','09:32','452 · Recipient mailbox temporarily full',3],
  [4808,1,'Welcome guide','sofia@inkfold.example','jo@garden.example','Queued','09:28','Waiting for the next delivery cycle',0],
  [4807,1,'Confirm your billing details','invoice@notice.example','hana@inkfold.example','Phishing','09:24','Sender domain mismatch and a suspicious link',9.6],
  [4806,2,'Claim your reward today','offer@deals.example','leo@northwind.example','Spam','09:21','Bulk sender reputation and repeated links',8.9],
  [4805,1,'Design digest, issue 18','news@studio.example','jamie@inkfold.example','Bulk mail','09:18','High-volume mailing list',6.4],
  [4804,1,'Client introductions','nora@inkfold.example','alan@press.example','Delivered','09:14','250 · Accepted by destination'],
  [4803,2,'Your reservation','leo@northwind.example','info@inn.example','Bounced','09:12','550 · Unknown recipient'],
  [4802,2,'Copy review','dina@ink.example','claire@northwind.example','Delivered','09:03','250 · Delivered to local mailbox']
 ].map(([id,domain,subject,from,to,state,time,detail,n])=>({id,domain,subject,from,to,state,time,detail,n}))
 return {
  queue:rows.slice(0,5),quarantine:rows.slice(5,8),
  delivery:rows.map((r,i)=>({...r,state:i>=5&&i<8?'Quarantined':r.state,event:r.id})),
  aliases:[{id:51,local:'support',domain:1,target:2},{id:52,local:'support',domain:2,target:3},{id:53,local:'hello',domain:1,target:1},{id:54,local:'billing',domain:2,target:7}],
  forwarding:[{id:61,source:2,target:1,copy:true},{id:62,source:3,target:7,copy:false},{id:63,source:5,external:'records@vault.example',copy:true,paused:true}],
  sample:0,checked:'09:42:00'
 }
}
function setScope(id){
 if(delegated)return denyAccess()
 scopeId=+id
 if(scopeId)dnsId=scopeId
 filter=query=mailQuery=mailFilter='';page=1
 render()
}
function mailRows(){
 const q=mailQuery.trim().toLowerCase()
 return data[view].filter(r=>inScope(r)&&(!mailFilter||r.state===mailFilter)&&
   [r.subject,r.from,r.to,'IMF-'+r.id,r.detail].join(' ').toLowerCase().includes(q))
}
const tones={Deferred:'amber',Queued:'blue',Held:'purple',Delivered:'green',Bounced:'pink',Quarantined:'amber',Phishing:'pink',Spam:'amber','Bulk mail':'purple',Removed:'gray',Deleted:'gray'}
const badge=s=>pill(s,tones[s]||'gray')
function mailResults(){
 const list=mailRows()
 const queue=view==='queue',spam=view==='quarantine'
 if(!list.length)return empty(mailQuery||mailFilter?'No messages match these filters.':queue?'The queue is clear.':spam?'No messages in quarantine.':'No delivery events for this domain.')
 return `<div class="flowHead"><span>Message</span><span>Recipient</span><span>${spam?'Verdict':'Status'}</span><span>${queue?'Attempts':spam?'Score':'Time'}</span><span></span></div>`+
 list.map(r=>button('message:'+(r.event||r.id),`<span><strong>${esc(r.subject)}</strong><small>${esc(r.from)}</small></span>
 <span>${esc(r.to)}<small>IMF-${r.id}</small></span>
 <span>${badge(r.state)}</span><span>${queue?r.n===1?'1 try':r.n+' tries':spam?r.n+' / 10':r.time}</span>${icon('chevron-right',16)}`,'flowRow')).join('')+
 `<footer>${list.length} ${view==='delivery'?'event':'message'}${list.length===1?'':'s'}<small>${spam?'Retained for 14 days':'Times in UTC'}</small></footer>`
}
function messagePage(){
 const queue=view==='queue',spam=view==='quarantine',list=data[view].filter(inScope)
 const stats=queue?['Queued','Deferred','Held']:spam?['Phishing','Spam','Bulk mail']:['Delivered','Deferred','Bounced']
 const sub=queue?'Review pending outbound mail and manage retries.':spam?'Review flagged mail before it reaches a mailbox.':'Trace incoming and outgoing messages by ID or address.'
 const states=[...new Set(list.map(r=>r.state))]
 if(!stats.includes(mailFilter)&&!states.includes(mailFilter))mailFilter=''
 const metrics=[['',list.length],...stats.map(s=>[s,list.filter(r=>r.state===s).length])]
 return heading(titles[view][0],sub,view==='delivery'?button('downloadMail',icon('download',16)+'Export CSV','secondary'):link('go:delivery','Delivery logs'))+
 `<div class="flowMetrics">${metrics.map(([s,n])=>button('mailFilter:'+s,`<span>${s||'Total'}</span><strong>${n}</strong>`,'card '+(s===mailFilter?'chosen':''))).join('')}</div>
 <section class="card"><div class="controls"><div class="filterSearch">${icon('search',17)}<input type="search" id="mailQuery" aria-label="Search messages" placeholder="Subject, address or ID" value="${esc(mailQuery)}"></div>${scopeSelect()}${selectBox('mailFilter',[['','All statuses'],...[...new Set([...stats,...states])].map(s=>[s,s])],mailFilter,'Message status')}</div>
 <div id="mailRows">${mailResults()}</div></section>`
}
function messageDetails(r){
 const spam=view==='quarantine',queue=view==='queue'
 const history=data.delivery.filter(e=>e.id===r.id)
 const actions=queue?
   (r.state==='Held'?primary('resume:'+r.id,'Resume','refresh-cw'):primary('retry:'+r.id,'Retry now','refresh-cw')+button('hold:'+r.id,'Hold','secondary'))+button('drop:'+r.id,'Remove','danger'):
   spam?primary('release:'+r.id,'Release','check')+button('discard:'+r.id,'Delete','danger'):''
 show('IMF-'+r.id,`<div class="box"><strong>${esc(r.subject)}</strong>${badge(r.state)}</div>
 ${settingRow('From',esc(r.from),'')}${settingRow('To',esc(r.to),'')}
 ${settingRow('Hosted domain',esc(domainBy(r.domain)?.name || "Removed domain"),r.time+' UTC')}
 <p>${esc(r.detail)}</p>
 ${spam?`<div class="protocolsSmall">${pill('Score '+r.n+'/10','amber',false)}${pill(r.n>9?'DMARC fail':'DMARC pass',r.n>9?'pink':'green',false)}</div><small>Links and attachments are disabled. Release only if you trust the sender.</small>`:
 queue?`<small>${r.n} delivery attempts · ${r.state==='Held'?'Retry paused':'Next retry in 5 minutes'}</small>`:
 `<h3>Message history</h3>${history.map(e=>settingRow(e.state,esc(e.detail),e.time)).join('')}`}
 ${actions?`<div class="actions">${actions}</div>`:''}`)
}
const messageOps={
 retry:['Retry delivery','Delivered','250 · Accepted on demo retry'],
 resume:['Resume delivery','Queued','Returned to the outbound queue'],
 hold:['Hold delivery','Held','Paused by an administrator'],
 drop:['Remove from queue','Removed','Removed by an administrator'],
 release:['Release message','Delivered','Released from quarantine to local mailbox'],
 discard:['Delete message','Deleted','Deleted from quarantine']
}
function handleMessage(action,id,confirmed=false){
 if(!permitted(action,String(id)))return denyAccess()
 const collection=['release','discard'].includes(action)?'quarantine':'queue'
 const row=data[collection].find(r=>r.id===id)
 if(!row)return
 const [label,state,detail]=messageOps[action]
 if(!confirmed&&['release','discard','drop'].includes(action)){
  const text=action==='release'?'Deliver this flagged message to '+row.to+'? Only release trusted mail.':'Remove this message from the demo server?'
  return confirmEdit(label+'?',row.subject+' · '+text,action+':'+id,label)
 }
 const time='09:42'
 if(action==='retry')row.n++
 if(['Held','Queued'].includes(state))Object.assign(row,{state,detail,time})
 else data[collection]=data[collection].filter(x=>x!==row)
 data.delivery.unshift({...row,state,detail,time,event:10000+data.serial++})
 done(detail,'IMF-'+id+' · '+row.to,collection)
}

const routeDomain=r=>r.source?userBy(r.source).domain:r.domain
const routeFrom=r=>r.source?mailAddress(userBy(r.source)):mailAddress(r)
const routeTo=r=>r.external||mailAddress(userBy(r.target))
const routeReady=r=>ready(domainBy(routeDomain(r)))&&[r.source,r.target].filter(Boolean).every(id=>{
 const u=userBy(id)
 return u.state==='Active'&&ready(domainBy(u.domain))
})
const routeState=r=>!routeReady(r)?'Unavailable':r.paused?'Paused':'Active'
function routing(){
 const alias=view==='aliases'
 const rows=data[view].filter(r=>!scopeId||routeDomain(r)===scopeId)
 const title=alias?'Add alias':'Add forwarding'
 const desc=alias?'Deliver an extra address to an existing mailbox.':'Redirect a mailbox to another address and choose whether to keep a copy.'
 return heading(titles[view][0],desc,primary('route:0',title))+
 `<section class="card panel"><div class="cardHead"><h2>${alias?'Alias addresses':'Forwarding rules'} · ${rows.length}</h2>${scopeSelect()}</div>
 ${rows.map(r=>button('route:'+r.id,
 `<span class="routeLine">${tile(alias?'tag':'forward',alias?'purple':'blue')}<span><strong>${esc(routeFrom(r))}</strong><small>${alias?'Alias':r.copy?'Keep a local copy':'Forward only'}</small></span></span>
 ${icon('right',17)}<span><strong>${esc(routeTo(r))}</strong><small>${r.external?'External recipient':esc(userBy(r.target).name)}</small></span>
 ${pill(routeState(r),!routeReady(r)?'amber':r.paused?'gray':'green')}${icon('chevron-right',17)}`,'routeRow')).join('')||empty('No rules for this domain.')}</section>
 <section class="card panel scope">${tile('globe','blue')}<div><strong>${delegated?'Local delivery only':alias?'One server, separate addresses':'Safe forwarding'}</strong>
 <p>${delegated?'Only the super admin can manage external or cross-domain delivery.':alias?'Each domain has its own aliases. The same name can deliver to different people on different domains. Aliases do not need a separate login or storage quota.':'Rules become unavailable when a linked mailbox is suspended. Circular routes and duplicate sources are blocked. External recipients require approval.'}</p></div></section>`
}
function routeEditor(id){
 const alias=view==='aliases',r=data[view].find(x=>x.id===id)
 const domains=data.domains.filter(ready)
 const users=active().filter(u=>ready(domainBy(u.domain)))
 const sources=users.filter(u=>(r||inScope(u))&&(!delegated||canManage(u)&&!delegated.lockedSources.has(u.id)))
 if(!r&&(!users.length||(!alias&&!sources.length)||(scopeId&&!ready(domainBy(scopeId)))))
  return show('Setup required','<p>Choose a verified domain with an active mailbox before adding a rule.</p>'+link(delegated?'go:dns':'go:domains','Review DNS')+link('go:users','Review users'))
 const choices=list=>list.map(u=>[u.id,mailAddress(u)])
 const domain=scopeId||domains.find(d=>d.primary)?.id||domains[0]?.id
 const name=alias?'alias':'forwarding'
 const fields=alias?field('Alias name','local',r?.local,'text','maxlength="64" placeholder="support" autocapitalize="none"')+
  pick('Hosted domain','domain',domains.map(d=>[d.id,d.name]),r?.domain||domain)+pick('Deliver to','target',choices(users),r?.target||users.find(u=>u.domain===domain)?.id):
  pick('From mailbox','source',choices(sources),r?.source)+
  (delegated?pick('Forward to','destination',users.map(u=>[mailAddress(u),mailAddress(u)]),r?routeTo(r):undefined)+
  `<label class="checkLine"><input type="checkbox" name="copy" ${r&&!r.copy?'':'checked'}>Keep a copy in this mailbox</label>`:
  field('Forward to','destination',r?routeTo(r):'','email','list="targets" placeholder="name@example.org" maxlength="254"')+
  `<datalist id="targets">${users.map(u=>`<option value="${esc(mailAddress(u))}"></option>`).join('')}</datalist>
  <label class="checkLine"><input type="checkbox" name="copy" ${r&&!r.copy?'':'checked'}>Keep a copy in this mailbox</label>
  <label class="checkLine"><input type="checkbox" name="approve">I approve delivery outside this server</label><small>Only required for an external destination.</small>`)
 const edit=r?button('removeRoute:'+id,'Delete','danger'):''
 if(r&&!routeReady(r))return show('Rule unavailable','<p>Restore the linked mailbox or verify its domain to resume editing this rule.</p>'+edit)
 show((r?'Edit ':'Add ')+name,fields+(r?`<label class="checkLine"><input type="checkbox" name="enabled" ${r.paused?'':'checked'}>Rule enabled</label>`:''),
 'route:'+id,r?'Save changes':'Create '+name,edit)
}
function saveRoute(id,f){
 if(!permitted('route',String(id),f))return denyAccess()
 const rows=data[view],old=rows.find(x=>x.id===id)
 let entry
 if(view==='aliases'){
  const local=f.local.trim().toLowerCase(),domain=+f.domain
  if(!validLocal(local))return error('Enter a valid alias name without the domain.')
  if([...data.users,...rows.filter(x=>x!==old)].some(x=>x.local===local&&x.domain===domain))
   return error('This address already exists on that domain.')
  entry={local,domain,target:+f.target}
 }else{
  const source=+f.source,to=f.destination.trim().toLowerCase()
  if(rows.some(r=>r!==old&&r.source===source))return error('Edit the existing rule for this mailbox.')
  const parts=to.split('@')
  if(parts.length!==2||!validHost(parts[1])||!validLocal(parts[0]))return error('Enter a full email address.')
  const target=data.users.find(u=>mailAddress(u)===to)
  if(!target){
   if(data.domains.some(d=>d.name===parts[1]))return error('Select an active local mailbox directly. Aliases cannot be forwarding targets.')
   if(!f.approve)return error('Approve external delivery to continue.')
   entry={source,external:to,copy:!!f.copy}
  }else{
   let next=target.id
   const visited=new Set([source])
   while(next){
    if(visited.has(next))return error('This rule would create a forwarding loop.')
    visited.add(next)
    next=rows.find(r=>r!==old&&r.source===next)?.target
   }
   entry={source,target:target.id,copy:!!f.copy}
  }
 }
 if(!routeReady(entry))return error('Use active mailboxes on verified domains.')
 entry.id=id||data.serial++
 entry.paused=!!old&&!f.enabled
 if(old)rows.splice(rows.indexOf(old),1,entry)
 else rows.unshift(entry)
 if(scopeId)scopeId=dnsId=routeDomain(entry)
 done(old?'Routing rule updated':'Routing rule created',routeFrom(entry)+' → '+routeTo(entry),view)
}

const samples=[
 ['CPU usage','%', [22,26,23,32,28,32,42,29,32,28,36,31,29,44,32,26,31,28,35,32,28,24,29,33]],
 ['Memory','%', [53,52,54,56,58,55,54,59,58,57,60,58,61,60,61,63,62,62,61,63,64,62,60,58]],
 ['SMTP latency',' ms',[80,78,81,86,91,87,80,74,77,68,72,75,71,79,75,85,78,77,78,72,77,74,79,75]]
]
const services=[
 ['Mail submission','SMTP · 587','STARTTLS'],['Mailbox access','IMAP · 993','TLS'],['Mail exchange','SMTP · 25','STARTTLS'],
 ['Webmail & DAV','HTTPS · 443','TLS 1.3'],['Spam filter','Inbound inspection','Filtering'],['Queue worker','Outbound delivery','Jobs']
]
function sampleValues(series){
 const offset=data.sample%series.length
 return series.slice(offset).concat(series.slice(0,offset))
}
function healthMetrics(){
 const charts=samples.map(([name,unit,series],i)=>{
  const values=sampleValues(series),color=['var(--violet)','var(--mint)','var(--blue)'][i]
  const points=values.map((v,j)=>j*10+','+(80-v*(i===2 ? .65 : 1))).join(' ')
  return `<section class="card spark"><small>${name}</small><strong>${values.at(-1)}${unit}</strong>
  <svg aria-hidden="true" viewBox="0 0 230 80" preserveAspectRatio="none" style="color:${color}"><polygon points="0,80 ${points} 230,80" fill="currentColor" opacity=".09"/><polyline points="${points}" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke" fill="none"/></svg></section>`
 }).join('')
 return `<div class="metrics">${charts}<section class="card spark"><small>Disk usage</small><strong>${Math.round(usedTotal()/data.capacity*100)}%</strong>${progress(usedTotal(),data.capacity,usedTotal()>=.9*data.capacity)}<small>${gb(data.capacity-usedTotal())} free</small></section></div>`
}
function serviceState(i){
 if(i===4&&!data.policies.spam)return pill('Disabled','amber')
 if(i===1&&!data.policies.tls)return pill('TLS optional','amber')
 return pill('Healthy')
}
function health(){
 const delayed=data.queue.filter(r=>r.state==='Deferred').length
 return heading('Server health','Simulated monitoring across all hosted domains.',button('autoHealth',autoHealth?'Pause':'Auto · 15s','secondary')+primary('refreshHealth','Refresh','refresh-cw'))+
 `<section class="monitorLine">${pill('Online')}<strong>${esc(data.host)}</strong><span>Uptime · 42 days</span><small id="checked">Sampled ${data.checked} UTC</small></section>
 <div id="vitals">${healthMetrics()}</div>
 <div class="grid"><section class="card panel">${cardHead('Service checks',pill(services.length+' services','gray',false))}
 ${services.map(([label,note],i)=>button('service:'+i,`${tile(['send','inbox','mail','globe','shield-check','clock-3'][i],'purple')}<span><strong>${label}</strong><small>${note}</small></span>${serviceState(i)}${icon('chevron-right',15)}`,'task')).join('')}</section>
 <section class="card panel">${cardHead('Operational status')}
 ${settingRow('Mail queues',data.queue.length+' waiting',pill(delayed+' deferred',delayed?'amber':'green'))}
 ${settingRow('Storage',gb(data.capacity)+' capacity',pill(usedTotal()>=.9*data.capacity?'Low space':'Normal',usedTotal()>=.9*data.capacity?'amber':'green'))}
 ${settingRow('Last backup',data.backed?'Just now':'Today at 03:00 UTC',pill('Complete'))}
 ${settingRow('TLS certificate','Expires in 63 days',pill('Valid'))}
 ${settingRow('Domain checks',pending().length+' pending',link('go:domains','Review'))}
 ${link('allQueues','View all queues')}</section></div>`
}
function refreshHealth(){
 data.sample++
 data.checked=new Date().toISOString().slice(11,19)
 $('#checked').textContent='Sampled '+data.checked+' UTC'
 $('#vitals').innerHTML=healthMetrics()
}
let healthTimer
function configureHealth(enabled){
 clearInterval(healthTimer)
 autoHealth=enabled
 if(enabled)healthTimer=setInterval(()=>{
  if(view==='health'&&!dialog.open&&!document.hidden)refreshHealth()
 },15000)
}
