'use strict'
const $ = selector => document.querySelector(selector)
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const art = name => '../assets/'+name
const money = n => Number(n.toFixed(1)).toLocaleString('en-US')
const gb = n => money(n)+' GB'
const params=new URLSearchParams(location.search)
const customIcons={
 overview:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
 dns:'<rect x="8" y="2" width="8" height="6" rx="1.3"/><rect x="2" y="16" width="7" height="6" rx="1.3"/><rect x="15" y="16" width="7" height="6" rx="1.3"/><path d="M12 8v4M5.5 16v-4h13v4"/>',
 database:'<ellipse cx="12" cy="5" rx="8" ry="3.2"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
 server:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.1M7 17.5h.1"/>',
 bell:'<path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9ZM10 21a3 3 0 0 0 4 0"/>',
 pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
 warning:'<path d="m10.5 4-8 14a1.8 1.8 0 0 0 1.6 2.7h15.8a1.8 1.8 0 0 0 1.6-2.7l-8-14a1.7 1.7 0 0 0-3 0Z M12 9v4m0 3h.01"/>',
 trend:'<path d="m3 17 7-7 4 4 7-8m-7 0h7v7"/>',
 right:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
}
const icon=(key,n=19)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${customIcons[key]||symbols[key]}</svg>`
const button=(act,label,cls='',tip='')=>`<button type="button" class="${cls}" data-act="${esc(act)}" ${tip?`aria-label="${esc(tip)}" title="${esc(tip)}"`:''}>${label}</button>`
const tool=(act,key,label)=>button(act,icon(key),'tool',label)
const primary=(act,text,key='plus')=>button(act,icon(key,17)+text,'primary')
const link=(act,text)=>button(act,text+icon('chevron-right',15),'link')
const pill=(text,tone='green',dot=true)=>`<span class="pill ${tone}">${dot?'<i></i>':''}${esc(text)}</span>`
const tile=(key,tone)=>`<span class="tile ${tone}">${icon(key,20)}</span>`
const titles={...mailPages,admins:['Administrators','shield-check'],overview:['Overview','overview'],users:['Users','users-round'],domains:['Domains','globe'],dns:['DNS records','dns'],storage:['Storage','database'],security:['Security','shield-check'],log:['Activity log','list'],settings:['Settings','settings']}
const protocols={MX:'10 mail.inkfold.example.',SPF:'v=spf1 mx -all',DKIM:'v=DKIM1; k=rsa; p=DEMO_PUBLIC_KEY',DMARC:'v=DMARC1; p=quarantine'}
function defaults(){
 const domains=['inkfold.example','northwind.example','papertrail.example'].map((name,i)=>({id:i+1,name,primary:i===0}))
 const records=domains.flatMap(d=>Object.entries(protocols).map(([protocol,value],j)=>({
  id:d.id*10+j,domain:d.id,protocol,name:['@','@','ink._domainkey','_dmarc'][j],type:j?'TXT':'MX',
  value:d.id===3&&j===3?'v=DMARC1; p=none':value,ttl:3600,ok:d.id!==3||j!==3
 })))
 const users=['Jamie Rivera','Hana Mori','Leo Bennett','Amara Brooks','Sofia Reyes','Ken Ito','Claire Wilson','David Park','Lucy Walsh','Miles Cole','Noah Ellis','Maya Chen','Nora Flores','Felix Novak','Eva Bell','Kai Tan','Ada Singh','Alex Reed','Min Park','Sam Kim','Jules Fox','Ivy Chen','Ava Rose','Theo Adams'].map((name,i)=>{
  const used=[14.6,23.4,8.2,7.4,12.8,5.1,9.7,14.2,3.9,7.3,5.3,6.8,15.4,2.4,2.1,10.8,5.9,7.6,10.5,8.2,5.4,6.4,0,0][i]
  return {id:i+1,name,local:name.split(' ')[0].toLowerCase(),domain:i%4===2?2:1,role:i===0?'Owner':(i===4||i===6)?'Admin':'Member',state:i===22?'Suspended':i===23?'Invited':'Active',mfa:![2,7,22,23].includes(i),used,limit:25,avatar:[9,0,1,2,3,8,5,11,10,7,6][i],last:['Now','8 min ago','21 min ago','1 hr ago','3 hr ago','Yesterday'][i%6]}
 })
 return {...mailSamples(),users,domains,records,host:'mail.inkfold.example',capacity:400,trash:16.8,backup:34.2,retention:30,limit:25,threshold:90,
  policies:{mfa:false,tls:true,spam:true,alerts:true,invite:true},
  sessions:[{id:1,user:1,name:'Chrome on macOS',time:'This device'},{id:2,user:5,name:'Safari on iPhone',time:'12 min ago'},{id:3,user:1,name:'Firefox on Linux',time:'Yesterday'}],
  log:[
   ['User added','Theo Adams was invited to inkfold.example','users','4 min ago',1],
   ['Domain verified','northwind.example passed all DNS checks','domains','28 min ago',2],
   ['Backup completed','Mailbox snapshot saved · 34.2 GB','storage','1 hr ago'],
   ['Security updated','Spam filtering was enabled','security','2 hr ago'],
   ['Quota updated','Hana Mori’s mailbox limit changed to 25 GB','storage','Yesterday',1],
   ['DNS record edited','DMARC policy changed for papertrail.example','dns','Yesterday',3]
  ],serial:100}
}
let data=defaults(),view=Object.hasOwn(titles,location.hash.slice(1))?location.hash.slice(1):'overview'
let dark=params.get('theme')==='dark',menu=false,range='7',dnsId=1,filter='',query='',logFilter='',page=1,sort='name'
const dialog=$('#overlay')
let toastTimer,focusBefore
const domainBy=id=>data.domains.find(d=>d.id===+id)
const userBy=id=>data.users.find(u=>u.id===+id)
const recordsFor=id=>data.records.filter(r=>r.domain===id)
const primaryDomain=()=>data.domains.find(d=>d.primary)
const mailAddress=u=>u.local+'@'+domainBy(u.domain).name
const active=()=>data.users.filter(u=>u.state==='Active')
const mfaMissing=()=>active().filter(u=>!u.mfa)
const usedMail=()=>data.users.reduce((sum,u)=>sum+u.used,0)
const usedTotal=()=>usedMail()+data.backup+data.trash
const overQuota=u=>u.used/u.limit*100>=data.threshold
const ready=d=>Object.keys(protocols).every(k=>recordsFor(d.id).some(r=>r.protocol===k&&r.ok))
const pending=()=>data.domains.filter(d=>!ready(d))
const face=(u,size=36)=>u.avatar!==undefined?`<img src="${art('p'+u.avatar+'.webp')}" class="avatar" width="${size}" height="${size}" alt="">`:`<span class="avatar initials" style="--size:${size}px">${esc(u.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</span>`
function logEvent(title,note,section,domain){
 const actor=delegated?mailAddress(currentAdmin()):'Super admin'
 data.log.unshift([title,actor+' · '+note,section,'Just now',delegated?.domain||domain])
}
function attention(){
 const tasks=[]
 for(const d of pending())tasks.push(['Review DNS records',d.name,'dns:'+d.id,'globe','amber'])
 for(const u of data.users.filter(overQuota))tasks.push(['Mailbox near quota',u.name+' · '+Math.round(u.used/u.limit*100)+'% used','user:'+u.id,'database','pink'])
 if(mfaMissing().length)tasks.push(['Two-step verification',mfaMissing().length+' active users without 2FA','missing','shield-check','purple'])
 if(!delegated&&!data.policies.tls)tasks.push(['Review TLS policy','Encryption is optional','go:security','lock-keyhole','amber'])
 return tasks
}
function nav(){
 const counts={dns:pending().length,queue:data.queue.filter(inScope).length,quarantine:data.quarantine.filter(inScope).length}
 const row=k=>!allowedPage(k)?'':button('go:'+k,icon(titles[k][1],19)+ (k==='quarantine'?'Quarantine':titles[k][0])+(counts[k]?`<b>${counts[k]}</b>`:''),'navRow '+(view===k?'selected':''))
 return `<aside class="sidebar ${menu?'open':''}" aria-label="Administration">
 <div class="wordmark"><img src="${art('mark.svg')}" alt="">Inkfoldmail ${tool('menu','x','Close navigation')}</div>
 ${delegated?button('profile',icon('globe')+`<span><strong>${esc(currentDomain().name)}</strong><small>Domain workspace</small></span>`,'host'):button('server',icon('server')+`<span><strong>${esc(data.host)}</strong><small><i class="dot"></i>Server online</small></span>`+icon('chevrons-up-down',15),'host')}
 <nav aria-label="Main"><h3>Workspace</h3>${['overview','admins','users','domains','dns','aliases','forwarding'].map(row).join('')}<h3>Mail flow</h3>${['queue','delivery','quarantine'].map(row).join('')}<h3>${delegated?'History':'System'}</h3>${['health','storage','security','log','settings'].map(row).join('')}</nav>
 ${button('profile',face(currentAdmin(),35)+`<span><strong>${esc(currentAdmin().name)}</strong><small>${roleLabel()}</small></span>`+icon('ellipsis',17),'profile')}
 </aside>${menu?button('menu','','scrim','Close sidebar'):''}`
}
matchMedia('(max-width:1050px)').addEventListener('change',()=>{if(menu){menu=false;render()}})
function render(){
 if(!allowedPage(view))view='overview'
 if(delegated)scopeId=dnsId=delegated.domain
 document.documentElement.classList.toggle('dark',dark)
 document.title=titles[view][0]+' · Inkfoldmail Admin'
 $('#shell').innerHTML=nav()+`<div class="main">
 <header>${tool('menu','menu','Open navigation')}<span class="crumb">${roleLabel()} ${icon('chevron-right',15)}<strong>${titles[view][0]}</strong></span>
 ${button('search',icon('search',17)+'<span>Search console</span><kbd>/</kbd>','search','Search console')}
 ${button('about','Demo','demo') }${tool('theme',dark?'sun':'moon',dark?'Light mode':'Dark mode')}
 ${button('attention',icon('bell',20)+(data.policies.alerts&&attention().length?'<i></i>':''),'tool bell','Notifications')}</header>
 ${workspaceBanner()}<main id="content">${({overview,admins:administrators,users,domains,dns,storage,security,log:activity,settings,health,queue:messagePage,delivery:messagePage,quarantine:messagePage,aliases:routing,forwarding:routing})[view]()}</main></div>`
 $('.main').inert=menu
 $('#shell').querySelector('.selected')?.setAttribute('aria-current','page')
 const navPane=$('nav'),selected=$('.navRow.selected')
 if(selected&&navPane.clientHeight&&selected.offsetTop+selected.offsetHeight>navPane.clientHeight)navPane.scrollTop=selected.offsetTop-navPane.clientHeight/2
}
function navigate(next){
 if(!allowedPage(next))return denyAccess()
 menu=false;mailFilter=mailQuery='';view=next;page=1;filter='';query='';logFilter='';sort='name'
 try{history.pushState(null,'','#'+view)}catch{}
 render();window.scrollTo(0,0)
}
window.addEventListener('popstate',()=>{if(dialog.open)closePanel();menu=false;mailFilter=mailQuery='';view=Object.hasOwn(titles,location.hash.slice(1))?location.hash.slice(1):'overview';page=1;filter='';query='';render()})
function heading(title,sub,actions=''){
 return `<section class="heading"><div><h1>${title}</h1><p>${sub}</p></div><div class="actions">${actions}</div></section>`
}
const cardHead=(title,more='')=>`<div class="cardHead"><h2>${title}</h2>${more}</div>`
function metric(title,value,caption,key,tone,action){
 return button(action,`<span class="metricHead">${tile(key,tone)}${title}</span><strong>${value}</strong><small>${caption}</small>`,'card metric')
}
const series={
 '7':[[920,1210,980,1640,1320,1550,1750],[378,592,445,719,608,748,626]],
 '24':[[68,38,59,124,194,132,174,149,187,205,155,165],[30,17,41,54,88,72,98,65,82,71,46,70]],
 '30':[[3220,4120,2850,4690,3810,3440,5400,4130,5100,4650],[1720,1940,1270,2130,1540,1840,2390,1920,2130,1850]]
}
const periodLabels={'24':'Last 24 hours','7':'Last 7 days','30':'Last 30 days'}
const sum=xs=>xs.reduce((a,b)=>a+b,0)
function chart(){
 const [received,sent]=series[range],max=range==='7'?2000:range==='24'?240:6000
 const labels=range==='7'?['Apr 2','Apr 3','Apr 4','Apr 5','Apr 6','Apr 7','Apr 8']:range==='24'?['12am','2am','4am','6am','8am','10am','12pm','2pm','4pm','6pm','8pm','10pm']:['Mar 10','Mar 13','Mar 16','Mar 19','Mar 22','Mar 25','Mar 28','Mar 31','Apr 3','Apr 6']
 const width=590,y=n=>174-164*n/max,step=width/(received.length-1)
 const lines=[received,sent].map((values,i)=>{
  const color=i?'var(--mint)':'var(--violet)'
  let path='M0 '+y(values[0])
  values.slice(1).forEach((n,k)=>{const x=(k+.5)*step;path+=' C'+x+' '+y(values[k])+' '+x+' '+y(n)+' '+(k+1)*step+' '+y(n)})
  return `<defs><linearGradient id="fill${i}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".19"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
  <path fill="url(#fill${i})" d="${path} L590 174 H0Z"/><path d="${path}" stroke="${color}" stroke-width="2.7" fill="none" vector-effect="non-scaling-stroke"/>`
 }).join('')
 return `<section class="card chart">${cardHead('Mail traffic',selectBox('range',Object.entries(periodLabels),range,'Traffic period'))}
 <div class="legend"><span><i></i>Received <b>${money(sum(received))}</b></span><span><i></i>Sent <b>${money(sum(sent))}</b></span></div>
 <div class="plot"><div class="ticks">${[4,3,2,1,0].map(v=>`<span>${money(max*v/4)}</span>`).join('')}</div>
 <svg viewBox="0 0 590 180" preserveAspectRatio="none" role="img" aria-label="Received and sent messages"><g stroke="var(--border)" stroke-dasharray="4 5">${[4,3,2,1,0].map(v=>`<path d="M0 ${y(max*v/4)}h590"/>`).join('')}</g>${lines}</svg>
 <div class="points">${labels.map((s,i)=>`<button type="button" style="left:${100*i/(labels.length-1)}%" aria-label="${s}, ${received[i]} received, ${sent[i]} sent"><span>${s}<br>${money(received[i])} received<br>${money(sent[i])} sent</span></button>`).join('')}</div>
 <div class="axis ${range==='7'?'':'long'}">${labels.map((s,i)=>`<span class="${(i%2||i===labels.length-2)&&i!==labels.length-1?'minor':''}" style="left:${100*i/(labels.length-1)}%">${s}</span>`).join('')}</div></div>
 </section>`
}
function usageCard(){
 const parts=[['Mailboxes',usedMail(),'var(--violet)'],['Backups',data.backup,'var(--mint)'],['Trash',data.trash,'var(--gold)'],['Free',data.capacity-usedTotal(),'var(--empty)']]
 let offset=0
 const circles=parts.map(([label,n,c])=>{
  const length=n/data.capacity*100
  const item=`<circle cx="65" cy="65" r="55" pathLength="100" stroke="${c}" stroke-width="14" fill="none" stroke-dasharray="${Math.max(0,length-.65)} 100" stroke-dashoffset="${-offset}"/>`
  offset+=length;return item
 }).join('')
 return `<section class="card usage">${cardHead('Storage usage',view==='overview'?link('go:storage','Manage'):tool('capacity','settings-2','Edit capacity'))}
 <div class="ring"><svg viewBox="0 0 130 130">${circles}</svg><div><strong>${Math.round(usedTotal()/data.capacity*100)}%</strong><small>of ${gb(data.capacity)}</small></div></div>
 <div class="parts">${parts.map(([name,n,c])=>`<span><i style="background:${c}"></i>${name}<b>${gb(n)}</b></span>`).join('')}</div></section>`
}
function eventsList(list){
 return list.map(([title,note,key,time])=>`<div class="event">${tile(titles[key][1],({security:'amber',storage:'blue',domains:'green'})[key]||'purple')}<div><strong>${esc(title)}</strong><small>${esc(note)}</small></div><time>${esc(time)}</time></div>`).join('')||empty('No matching activity')
}
function taskList(max=100){
 return attention().slice(0,max).map(([title,note,act,key,tone])=>button(act,tile(key,tone)+`<span><strong>${esc(title)}</strong><small>${esc(note)}</small></span>`+icon('chevron-right',17),'task')).join('')||empty('All caught up')
}
function overview(){
 if(delegated)return domainSummary()
 const n=active().length,verified=data.domains.filter(ready).length
 return heading('Server overview','Wednesday, April 8, 2026',primary('newUser','Add user'))+
 `<div class="metrics">${metric('Users',data.users.length,`${n} active · ${data.users.filter(u=>u.state==='Invited').length} invited`,'users-round','purple','go:users')}
 ${metric('Domains',data.domains.length,`${verified} verified · ${pending().length} pending`,'globe','blue','go:domains')}
 ${metric('Messages',money(sum(series[range].flat())),periodLabels[range],'mail','green','period')}
 ${metric('2FA coverage',n?Math.round(100*(1-mfaMissing().length/n))+'%':'—',`${n-mfaMissing().length} of ${n} active users`,'shield-check','amber','go:security')}</div>
 <div class="grid">${chart()}${usageCard()}
 <section class="card panel">${cardHead('Recent activity',link('go:log','View all'))}${eventsList(data.log.slice(0,4))}</section>
 <section class="card panel tasks">${cardHead('Needs attention',pill(attention().length,attention().length?'amber':'green',false))}${taskList(4)}</section>
 </div>`
}


const options=(values,current)=>values.map(([value,text])=>`<option value="${esc(value)}" ${String(value)===String(current)?'selected':''}>${esc(text)}</option>`).join('')
const selectBox=(id,values,current,name)=>`<select id="${id}" aria-label="${esc(name)}">${options(values,current)}</select>`
const field=(title,id,value='',type='text',extra='')=>`<label>${title}<input name="${id}" type="${type}" value="${esc(value)}" ${extra} required></label>`
const pick=(name,id,list,val)=>`<label>${name}<select name="${id}">${options(list,val)}</select></label>`
const empty=text=>`<div class="empty"><img src="${art('ori.svg')}" width="68" alt=""><p>${text}</p></div>`
const statePill=u=>pill(u.state,({Active:'green',Suspended:'pink',Invited:'amber'})[u.state])
const identity=u=>`<span class="identity">${face(u)}<span><strong>${esc(u.name)}</strong><small>${esc(mailAddress(u))}</small></span></span>`
const progress=(n,max,warn=false)=>`<div class="bar ${warn?'warn':''}"><i style="width:${Math.min(100,n/max*100)}%"></i></div>`
const table=(names,rows)=>`<div class="scrollTable"><table><thead><tr>${names.map(k=>`<th>${k}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>${rows.length?'':empty('No matches found')}`
const cells=(...values)=>`<tr>${values.map(v=>`<td>${v}</td>`).join('')}</tr>`
const domainChoices=()=>data.domains.map(d=>[d.id,d.name])
const filterSearch=()=>`<div class="filterSearch">${icon('search',17)}<input type="search" id="query" placeholder="Find a user" aria-label="Find a user" value="${esc(query)}"></div>`
function userTable(){
 const rows=scopedUsers().filter(u=>(u.name+' '+mailAddress(u)).toLowerCase().includes(query.toLowerCase())&&(!filter||u.state===filter||filter==='2fa'&&u.state==='Active'&&!u.mfa||filter==='quota'&&overQuota(u)))
 if(sort==='usage')rows.sort((a,b)=>b.used/b.limit-a.used/a.limit)
 if(sort==='alpha')rows.sort((a,b)=>a.name.localeCompare(b.name))
 const count=Math.max(1,Math.ceil(rows.length/9))
 page=Math.min(count,page)
 const start=(page-1)*9
 return table(['User','Role','Status','Storage','2FA','Last seen',''],rows.slice(start,start+9).map(u=>cells(
  button('user:'+u.id,identity(u),'idBtn'),roleName(u),statePill(u),
  `<small>${money(u.used)} / ${u.limit} GB</small>${progress(u.used,u.limit,overQuota(u))}`,
  u.mfa?pill('On','green',false):pill('Off','gray',false),u.last,tool('user:'+u.id,'ellipsis','Manage '+u.name)
 )))+`<footer><small>${rows.length?start+1:0}–${Math.min(start+9,rows.length)} of ${rows.length} users</small><div class="actions">${page>1?tool('prev','chevron-left','Previous page'):''}${page} / ${count}${page<count?tool('next','chevron-right','Next page'):''}</div></footer>`
}
function users(){
 return heading('Users','Manage mailboxes, permissions and sign-in access.',button('exportUsers',icon('download',16)+'Export','secondary')+primary('newUser','Add user'))+
 `<section class="card"><div class="controls">${filterSearch()}${scopeSelect()}${selectBox('filter',[['','All users'],['Active','Active'],['Invited','Invited'],['Suspended','Suspended'],['2fa','Missing 2FA'],['quota','Near quota']],filter,'Filter users')}
 ${selectBox('sort',[['name','Default order'],['alpha','Name A–Z'],['usage','Quota usage']],sort,'Sort users')}</div><div id="userRows">${userTable()}</div></section>`
}
function domains(){
 return heading('Domains','Set up mail routing and verify sender authentication.',primary('newDomain','Add domain'))+
 `<section class="card panel">${cardHead('Mail domains',pill(data.domains.length+' total','gray',false))}
 ${data.domains.map(d=>`<div class="domainRow">${tile('globe',ready(d)?'blue':'amber')}
 <div class="grow"><strong>${esc(d.name)}</strong> ${d.primary?pill('Primary','purple',false):''}<small>${data.users.filter(u=>u.domain===d.id).length} users · ${recordsFor(d.id).length} records</small></div>
 ${pill(ready(d)?'Verified':'Pending',ready(d)?'green':'amber')}
 <div class="actions">${button('domainUsers:'+d.id,'Users','secondary')}${button('dns:'+d.id,'DNS records','secondary')}${tool('domain:'+d.id,'ellipsis','Manage '+d.name)}</div></div>`).join('')}</section>
 <section class="card panel scope">${tile('shield-check','purple')}<div><strong>Domain verification</strong><p>Each domain has its own MX, SPF, DKIM and DMARC records. Both can point to the same mail server. The primary domain is the default for new mailboxes. Verification here uses sample records.</p></div></section>`
}
function dns(){
 const domain=domainBy(dnsId),records=recordsFor(dnsId)
 return heading('DNS records','Preview records for your DNS provider. No live changes are made.',primary('newRecord','Add record'))+
 `<div class="controls bare">${delegated?pinnedDomain():selectBox('zone',domainChoices(),dnsId,'Domain')}${button('check',icon('refresh-cw',16)+'Check records','secondary')}</div>
 <div class="protocols">${Object.keys(protocols).map(k=>{
  const rec=records.find(r=>r.protocol===k),valid=rec?.ok
  return button(rec?'record:'+rec.id:'required:'+k,`<strong>${k}</strong>${pill(valid?'Pass':rec?'Review':'Missing',valid?'green':'amber')}`,'card protocol')
 }).join('')}</div>
 <section class="card"><div class="cardHead padded"><h2>${esc(domain.name)}</h2>${pill(ready(domain)?'Verified':'Pending',ready(domain)?'green':'amber')}</div>
 ${table(['Type','Name','Value','TTL','Status',''],records.map(r=>cells(pill(r.type,'purple',false),`<code>${esc(r.name)}</code>`,`<code class="value">${esc(r.value)}</code>`,r.ttl+'s',pill(r.ok?'Checked':'Review',r.ok?'green':'amber'),`<div class="actions">${tool('copy:'+r.id,'copy','Copy record value')}${tool('record:'+r.id,'square-pen','Edit '+r.protocol)}</div>`)))}</section>
 <p class="help">The DKIM key is a placeholder. Never publish these sample values in a live DNS zone.</p>`
}
function storage(){
 return heading('Storage','Monitor disk capacity and set mailbox limits.',button('capacity',icon('settings-2',17)+'Storage settings','secondary'))+
 `<div class="grid"><section class="card panel">${cardHead('Mailbox quotas',link('go:users','All users'))}
 ${[...data.users].sort((a,b)=>b.used/b.limit-a.used/a.limit).slice(0,5).map(u=>button('user:'+u.id,identity(u)+`<span class="quota"><small>${money(u.used)} / ${u.limit} GB</small>${progress(u.used,u.limit,overQuota(u))}</span>`+icon('chevron-right',16),'task quotaRow')).join('')}</section>
 ${usageCard()}<section class="card panel">${cardHead('Retention & cleanup')}
 ${settingRow('Trash retention',data.retention+' days',button('capacity','Edit','secondary'))}
 ${settingRow('Expired messages',gb(data.trash)+' available to reclaim',data.trash?button('cleanup','Clean up','secondary'):pill('Clean'))}</section>
 <section class="card panel">${cardHead('Backups') }<div class="backup">${tile('archive','blue')}<div><strong>${gb(data.backup)} snapshot</strong><small>Last backup · ${data.backed?'Just now':'Today, 3:00 AM'}</small></div></div>${button('backup',icon('refresh-cw',16)+'Run demo backup','secondary')}</section></div>`
}
const settingRow=(title,description,control)=>`<div class="setting"><div><strong>${title}</strong><small>${description}</small></div>${control}</div>`
const policies={
 mfa:['Require two-step verification','Prompt active users to enroll at their next sign-in.'],
 tls:['Require TLS','Require encrypted connections for client access.'],
 spam:['Spam protection','Filter suspected junk before delivery.'],
 alerts:['Admin notifications','Show an indicator when items need attention.'],
 invite:['Invitation-only registration','Limit registration to users invited by an admin.']
}
function policy(k){
 const [title,description]=policies[k]
 return settingRow(title,description,`<button type="button" data-act="policy:${k}" role="switch" aria-label="${title}" aria-checked="${data.policies[k]}" class="switch"><i></i></button>`)
}
function security(){
 return heading('Security','Review access policies, sessions and server protection.',button('go:log',icon('pulse',17)+'Activity log','secondary'))+
 `<div class="grid"><section class="card panel">${cardHead('Security policies')}${['mfa','tls','spam','invite'].map(policy).join('')}</section>
 <section class="card panel protect">${cardHead('Sign-in protection')}<img src="${art('kura.webp')}" alt=""><strong>${active().length-mfaMissing().length} of ${active().length} enrolled</strong><p>Active users with two-step verification</p>${link('missing','Review users')}</section>
 <section class="card panel">${cardHead('Admin sessions')}
 ${data.sessions.map(s=>settingRow(esc(userBy(s.user).name),esc(s.name)+' · '+s.time,s.id===1?pill('Current'):button('revoke:'+s.id,'Revoke','secondary'))).join('')}</section>
 <section class="card panel">${cardHead('Connection security')}
 ${settingRow('Incoming mail','IMAP · 993',pill(data.policies.tls?'TLS required':'TLS optional',data.policies.tls?'green':'amber'))}
 ${settingRow('Submission','SMTP · 587',pill('STARTTLS','blue'))}${settingRow('Webmail & DAV','HTTPS · 443',pill('TLS 1.3','blue'))}</section></div>
 <p class="help">All protocol results and sessions are illustrative.</p>`
}
function activity(){
 const list=data.log.filter(e=>!logFilter||e[2]===logFilter)
 return heading('Activity log',delegated?'Events for '+esc(currentDomain().name):'Changes made in this session and sample server events.',button('exportLog',icon('download',17)+'Export CSV','secondary'))+`<section class="card panel">${cardHead(delegated?'Domain events':'Server events',selectBox('logFilter',[['','All categories'],...(delegated?['users','dns','queue','quarantine','aliases','forwarding']:['admins','users','domains','dns','security','storage','settings','queue','quarantine','aliases','forwarding']).map(k=>[k,titles[k][0]])],logFilter,'Filter events'))}${eventsList(list)}</section>`
}
function settings(){
 return heading('Settings','Configure this demo server and console.')+`<section class="card panel">${cardHead('Server settings')}
 ${settingRow('Server hostname',esc(data.host),button('serverEdit','Edit','secondary'))}
 ${settingRow('Primary domain',esc(primaryDomain().name),link('go:domains','Manage'))}
 ${settingRow('Default mailbox limit',gb(data.limit),button('capacity','Edit','secondary'))}
 ${policy('alerts')}${settingRow('Appearance',dark?'Dark mode':'Light mode',button('theme',icon(dark?'sun':'moon',16)+'Switch theme','secondary'))}
 ${settingRow('Reset prototype','Restore the original sample data for this session.',button('reset','Reset demo','danger'))}</section>`
}


function show(title,html,form='',cta='Save changes',other='',danger=false){
 if(!dialog.open)focusBefore=document.activeElement
 dialog.innerHTML=`<div class="modalTop"><h2 id="dialog-title">${esc(title)}</h2>${tool('close','x','Close')}</div>`+(form?
 `<form data-form="${form}"><div class="modalBody">${html}<span role="alert" id="error"></span></div><footer>${other||button('close','Cancel','secondary')}<button type="submit" class="${danger?'dangerFill':'primary'}">${cta}</button></footer></form>`:`<div class="modalBody">${html}</div>`)
 if(!dialog.open)dialog.showModal()
 if(!matchMedia('(max-width:650px)').matches||form==='search')dialog.querySelector('input:not([readonly])')?.focus({preventScroll:true})
}
function closePanel(){
 dialog.close();dialog.innerHTML=''
 if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true})
}
function toast(message){
 clearTimeout(toastTimer);$('#toast').textContent=message
 toastTimer=setTimeout(()=>$('#toast').textContent='',2900)
}
function done(title,note,section,domain){
 closePanel();logEvent(title,note,section,domain);render();toast(title)
}
function error(text){
 $('#error').textContent=text;$('#error').scrollIntoView({block:'nearest'})
}
function confirmEdit(title,description,action,cta,danger=true){
 show(title,`<p>${esc(description)}</p>`,action,cta,'',danger)
}
function userEditor(id){
 const u=userBy(id),owner=u?.role==='Owner'
 if(delegated&&u&&!canManage(u))return show(roleName(u),identity(u)+'<p>Only the super admin can change this account.</p>')
 const available=data.domains.filter(d=>ready(d)||d.id===u?.domain)
 if(!available.length)return show('No verified domains','<p>Verify a domain before adding a user.</p>'+link(delegated?'go:dns':'go:domains','Review DNS'))
 const current=u?.domain||available.find(d=>d.id===scopeId)?.id||available.find(d=>d.primary)?.id||available[0].id
 const role=delegated?'<small>Member · Only the super admin can assign roles.</small>':owner?'<small>Super admin · Role and mailbox address are protected.</small>':pick('Role','role',[['Member','Member'],['Admin','Domain admin']],u?.role)
 const action=u&&!owner?button('status:'+id,u.state==='Suspended'?'Restore':u.state==='Invited'?'Cancel invite':'Suspend',u.state==='Suspended'?'secondary':'danger'):''
 show(u?'Manage user':'Add user',
 (u?`<div class="box">${identity(u)}${statePill(u)}</div>`: '<p>Invite a user to a verified mail domain. This creates a demo invitation only.</p>')+
 (owner?'':field('Full name','name',u?.name,'text','maxlength="80" autocomplete="off"')+field('Mailbox name','local',u?.local,'text','maxlength="64" autocapitalize="none" placeholder="alex"')+pick('Domain','domain',available.map(d=>[d.id,d.name]),current))+
 role+field('Mailbox limit (GB)','limit',u?.limit??data.limit,'number',`min="${Math.max(1,Math.ceil(u?.used||0))}" max="${data.capacity}"`)+
 (u?settingRow('Used space',gb(u.used),pill(u.mfa?'2FA on':'2FA off',u.mfa?'green':'amber'))+
 (!u.mfa&&u.state==='Active'?button('remind:'+id,'Send 2FA reminder','secondary'):'')+
 (u.state==='Invited'?button('resend:'+id,'Resend invitation','secondary'):''):''),
 'user:'+(id||0),u?'Save changes':'Invite user',action)
}
function recordEditor(id,required){
 const row=data.records.find(r=>r.id===+id),protocol=row?.protocol||required
 const base=protocol&&protocols[protocol]
 show(row?'Edit DNS record':'Add DNS record',
 `<p>${esc(domainBy(dnsId).name)} · Demo zone</p>`+
 (base?`<div class="recommend"><small>Recommended ${protocol}</small><code>${esc(base)}</code>${button('use:'+protocol,'Use recommended value','link')}</div>`:'')+
 pick('Type','type',['TXT','MX','A','AAAA','CNAME'].map(t=>[t,t]),row?.type||(required==='MX'?'MX':'TXT'))+
 field('Name','name',row?.name||({DKIM:'ink._domainkey',DMARC:'_dmarc'})[required]||'@','text','maxlength="128"')+
 `<label>Value<textarea rows="3" name="value" required maxlength="800">${esc(row?.value||base||'')}</textarea></label>`+
 pick('TTL (seconds)','ttl',[300,900,1800,3600,86400].map(v=>[v,v]),row?.ttl||3600)+
 '<small>Save locally, then run Check records to update verification.</small>',
 'record:'+(id||0),row?'Save changes':'Add record',row?button('removeRecord:'+id,'Delete','danger'):'')
}
function checkZone(){
 for(const r of recordsFor(dnsId))r.ok=protocols[r.protocol]?r.value===protocols[r.protocol]:Boolean(r.value)
 const d=domainBy(dnsId)
 done(ready(d)?'Domain verified':'DNS review needed',d.name+' · Demo comparison complete','dns')
}
function searchResults(s){
 const q=s.toLowerCase().trim()
 const matches=[
 ...Object.entries(titles).filter(([k])=>allowedPage(k)).map(([key,[title,ic]])=>[title,'Section',ic,'go:'+key]),
 ...data.users.map(u=>[u.name,mailAddress(u),'user-round','user:'+u.id]),
 ...data.domains.map(d=>[d.name,'DNS records','globe','dns:'+d.id])
 ].filter(([a,b])=>(a+' '+b).toLowerCase().includes(q))
 return matches.slice(0,9).map(([label,note,key,action])=>button(action,icon(key)+`<span><strong>${esc(label)}</strong><small>${esc(note)}</small></span>`,'task')).join('')||empty('No matching users or domains')
}
function exportCSV(kind){
 const rows=kind==='exportUsers'?[['Name','Address','Role','Status','Used GB','Limit GB','2FA'],...scopedUsers().map(u=>[u.name,mailAddress(u),roleName(u),u.state,u.used,u.limit,u.mfa])]:[['Action','Description','Category','Time'],...data.log.filter(e=>!logFilter||e[2]===logFilter)]
 saveCSV(rows)
}
function saveCSV(rows){
 const lines=rows.map(row=>row.map(value=>'"'+String(value).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines],{type:'text/csv'}));a.download='inkfold-'+view+'.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function act(command){
 const [key,val]=command.split(':'),u=userBy(val),d=domainBy(val),id=+val
 if(!permitted(key,val))return denyAccess()
 switch(key){
 case 'grant':return grantEditor()
 case 'unassign':return confirmEdit('Revoke domain access?',mailAddress(u)+' will become a member. Their admin sessions will end. Their mailbox will remain intact.',command,'Revoke access')
 case 'preview':return switchWorkspace(id)
 case 'exitPreview':return switchWorkspace(0)
 case 'domainUsers':scopeId=dnsId=id;closePanel();return navigate('users')
 case 'allQueues':scopeId=0;closePanel();return navigate('queue')
 case 'autoHealth':configureHealth(!autoHealth);return render()
 case 'refreshHealth':refreshHealth();return toast('Demo samples refreshed')
 case 'service':{
  const [name,endpoint,protocol]=services[id]
  return show(name,`<div class="box"><strong>${endpoint}</strong>${serviceState(id)}</div>${settingRow('Server',esc(data.host),pill(id===1&&!data.policies.tls?'Optional TLS':protocol,'blue',false))}${settingRow('Last simulated check',data.checked+' UTC','')}${link(id===5?'allQueues':'go:security',id===5?'Inspect queues':'Security settings')}`)
 }
 case 'mailFilter':mailFilter=val;return render()
 case 'message':return messageDetails(data[view].find(r=>(r.event||r.id)===id))
 case 'downloadMail':return saveCSV([['ID','Subject','From','To','Status','Time (UTC)','Detail'],...mailRows().map(r=>['IMF-'+r.id,r.subject,r.from,r.to,r.state,r.time,r.detail])])
 case 'retry':case 'resume':case 'hold':case 'drop':case 'release':case 'discard':return handleMessage(key,id)
 case 'route':return routeEditor(id)
 case 'removeRoute':return confirmEdit('Delete rule?',routeFrom(data[view].find(r=>r.id===id))+' will stop routing mail.',command,'Delete rule')
 case 'menu':menu=!menu;render();$(menu?'.wordmark .tool':'header .tool').focus();return
 case 'theme':dark=!dark;render();return
 case 'close':return closePanel()
 case 'about':return show('About this console',`<p>Inkfoldmail · Self-hosted server administration</p><p>This prototype uses fictional data. All changes last until the page reloads. No real server, DNS zone or user account is contacted.</p>${delegated?'':link('go:settings','Console settings')}`)
 case 'server':return show('Server status',`<div class="box">${tile('server','purple')}<strong>${esc(data.host)}</strong>${pill('Online')}</div>${['IMAP · 993','SMTP · 587','HTTPS · 443','Background jobs'].map((k,i)=>settingRow(k,'Demo service',serviceState([1,0,3,5][i]))).join('')}${link('go:health','View server health')}${link('go:settings','Server settings')}`)
 case 'profile':return delegated?show('Domain admin',identity(currentAdmin())+'<p>Manage members, mail flow, DNS and local routes for this domain only.</p>'+pinnedDomain()):show('Super admin',identity(userBy(1))+link('go:admins','Manage administrators')+link('user:1','Mailbox settings')+link('go:security','Manage sessions')+link('go:settings','Console settings'))
 case 'attention':return show('Needs attention',taskList())
 case 'period':return show('Mail traffic',Object.entries(periodLabels).map(([k,v])=>button('range:'+k,v+(range===k?icon('check',16):''),'task')).join(''))
 case 'range':range=val;closePanel();render();return
 case 'search':show('Search console',`<input type="search" id="lookup" placeholder="Users, domains or sections" aria-label="Search console"><div id="results">${searchResults('')}</div>`);$('#lookup').focus();return
 case 'go':closePanel();return navigate(val)
 case 'missing':scopeId=delegated?.domain||0;closePanel();navigate('users');filter='2fa';render();return
 case 'dns':scopeId=dnsId=id;closePanel();return navigate('dns')
 case 'next':case 'prev':page+=key==='prev'?-1:1;render();return
 case 'exportLog':case 'exportUsers':return exportCSV(key)
 case 'newUser':return userEditor()
 case 'user':return userEditor(id)
 case 'status':{
  if(!u||u.role==='Owner')return
  const action=u.state==='Suspended'?'Restore access':u.state==='Invited'?'Cancel invitation':'Suspend user'
  return confirmEdit(action,mailAddress(u)+' · '+(u.state==='Invited'?'Remove this pending invitation?':u.state==='Suspended'?'Allow this user to sign in again?':'End active sessions and block sign-in. Mail is retained.'),command,action,u.state!=='Suspended')
 }
 case 'remind':case 'resend':return done(key==='remind'?'Demo reminder queued':'Demo invitation reissued',mailAddress(u),'users')
 case 'newDomain':return show('Add domain',field('Domain name','domain','','text','placeholder="studio.example" maxlength="190" autocomplete="off"')+'<p>A sample MX, SPF, DKIM and DMARC configuration will be prepared for review.</p>','domain','Add domain')
 case 'domain':return show('Manage domain',`<div class="box"><strong>${esc(d.name)}</strong>${pill(ready(d)?'Verified':'Pending',ready(d)?'green':'amber')}</div>${link('dns:'+id,'View DNS records')}${!d.primary&&ready(d)?button('makePrimary:'+id,'Make primary','secondary'):''}${!d.primary&&!domainInUse(id)?button('removeDomain:'+id,'Remove domain','danger'):'<small>Primary domains and domains with users, aliases or pending mail cannot be removed.</small>'}`)
 case 'makePrimary':if(ready(d)){data.domains.forEach(x=>x.primary=x===d);return done('Primary domain changed',d.name,'domains')}return
 case 'removeDomain':return confirmEdit('Remove domain?',d.name+' and its demo DNS records will be removed.',command,'Remove domain')
 case 'newRecord':return recordEditor()
 case 'record':return recordEditor(id)
 case 'required':return recordEditor(null,val)
 case 'use':dialog.querySelector('textarea').value=protocols[val];return
 case 'check':return checkZone()
 case 'removeRecord':return confirmEdit('Delete record?','The domain may require verification again.',command,'Delete record')
 case 'copy':{
  const value=data.records.find(r=>r.id===id).value
  if(navigator.clipboard)navigator.clipboard.writeText(value).then(()=>toast('Record copied')).catch(()=>show('Copy value',`<textarea readonly>${esc(value)}</textarea>`))
  else show('Copy value',`<textarea readonly>${esc(value)}</textarea>`)
  return
 }
 case 'capacity':return show('Storage settings',field('Disk capacity (GB)','capacity',data.capacity,'number',`min="${Math.ceil(usedTotal())}" max="1000000"`)+field('Default mailbox limit (GB)','limit',data.limit,'number','min="1"')+field('Quota warning (%)','threshold',data.threshold,'number','min="50" max="100"')+field('Trash retention (days)','retention',data.retention,'number','min="1" max="365"'),'capacity')
 case 'cleanup':return confirmEdit('Clean up expired trash?',`Reclaim ${gb(data.trash)} from the demo disk. Active mailbox data will be preserved.`,'cleanup','Clean up')
 case 'backup':data.backed=true;return done('Backup completed','Demo snapshot refreshed · '+gb(data.backup),'storage')
 case 'policy':return confirmEdit(policies[val][0],(data.policies[val]?'Disable':'Enable')+' this policy for the demo server? '+policies[val][1],command,data.policies[val]?'Disable':'Enable',data.policies[val])
 case 'revoke':return confirmEdit('Revoke session?','The selected administrator will be signed out on that device.',command,'Revoke')
 case 'serverEdit':return show('Server hostname',field('Hostname','host',data.host,'text','maxlength="190"')+'<small>Changing the display hostname does not rewrite DNS records.</small>','host')
 case 'reset':return confirmEdit('Reset demo?','All edits in this tab will be replaced by the original sample data.','reset','Reset demo')
 }
}
const validHost=s=>s.includes('.')&&s.split('.').every(k=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(k))
const validLocal=s=>/^[a-z0-9][a-z0-9._+-]{0,63}$/.test(s)&&!s.endsWith('.')&&!s.includes('..')
function submit(form){
 const f=Object.fromEntries(new FormData(form)),[key,val]=form.dataset.form.split(':'),id=+val
 if(!permitted(key,val,f))return denyAccess()
 const u=userBy(id),d=domainBy(id)
 switch(key){
 case 'grant':return changeAdmin(userBy(f.member),true,f.grantDomain)
 case 'unassign':return changeAdmin(u,false)
 case 'route':return saveRoute(id,f)
 case 'removeRoute':{
  const r=data[view].find(x=>x.id===id)
  data[view]=data[view].filter(x=>x!==r)
  return done('Routing rule deleted',routeFrom(r),view)
 }
 case 'release':case 'discard':case 'drop':return handleMessage(key,id,true)
 case 'user':{
  const owner=u?.role==='Owner',name=owner?u.name:f.name.trim(),local=owner?u.local:f.local.trim().toLowerCase(),domain=owner?u.domain:+f.domain
  if(!name||!validLocal(local))return error('Enter a name and valid mailbox address.')
  if(data.aliases.some(a=>a.local===local&&a.domain===domain))return error('This address is used by an alias.')
  if(data.users.some(row=>row.id!==id&&row.local===local&&row.domain===domain))return error('This address is already in use.')
  if(+f.limit<(u?.used||0))return error('The limit must cover the current mailbox usage.')
  const role=owner?'Owner':delegated?'Member':f.role
  if(!owner&&!['Admin','Member'].includes(role))return error('Choose a valid role.')
  if(!domainBy(domain)||(!ready(domainBy(domain))&&u?.domain!==domain))return error('Select a verified domain.')
  if(u?.role==='Admin'&&u.domain!==domain)return error('Revoke the admin role before moving this mailbox.')
  if(!Number.isInteger(+f.limit)||+f.limit<1||+f.limit>data.capacity)return error('Enter a valid quota.')
  const values={name,local,domain,role,limit:+f.limit}
  const roleChanged=u&&u.role!==role
  if(u){
   if(u.role==='Admin'&&values.role!=='Admin')data.sessions=data.sessions.filter(s=>s.user!==id)
   Object.assign(u,values)
  }
  else{data.users.unshift({...values,id:data.serial++,used:0,state:'Invited',last:'Never',mfa:false});filter=query='';page=1;sort='name'}
  if(scopeId)scopeId=dnsId=domain
  return done(roleChanged?(role==='Admin'?'Domain admin assigned':'Domain admin revoked'):u?'User updated':'User invited',mailAddress(values),roleChanged?'admins':'users',domain)
 }
 case 'status':
  if(!u||u.role==='Owner')return
  if(u.state==='Invited'){data.users=data.users.filter(x=>x!==u);return done('Invitation canceled',mailAddress(u),'users')}
  u.state=u.state==='Active'?'Suspended':'Active'
  if(u.state==='Suspended')data.sessions=data.sessions.filter(s=>s.user!==id)
  return done(u.state==='Active'?'Access restored':'User suspended',u.name,'users')
 case 'domain':{
  const name=f.domain.trim().toLowerCase()
  if(!validHost(name))return error('Enter a domain such as studio.example.')
  if(data.domains.some(x=>x.name===name))return error('This domain already exists.')
  if(data.forwarding.some(r=>r.external?.endsWith('@'+name)))return error('Remove external forwarding to this domain before adding it locally.')
  const row={id:data.serial++,name,primary:false}
  data.domains.push(row)
  for(const r of defaults().records.slice(0,4))data.records.push({...r,id:data.serial++,domain:row.id,ok:false})
  scopeId=dnsId=row.id;closePanel();navigate('dns')
  return done('Domain added',name,'domains')
 }
 case 'removeDomain':
  if(!d||d.primary||domainInUse(id))return
  if(scopeId===id)scopeId=0
  data.domains=data.domains.filter(x=>x.id!==id);data.records=data.records.filter(x=>x.domain!==id);dnsId=scopeId||primaryDomain().id
  return done('Domain removed',d.name,'domains')
 case 'record':{
  const r=data.records.find(r=>r.id===id),name=f.name.trim(),value=f.value.trim()
  if(!name||!value||/\s/.test(name))return error('Use a record name without spaces and a nonempty value.')
  const protocol=f.type==='MX'&&name==='@'?'MX':f.type!=='TXT'?'Custom':name==='_dmarc'?'DMARC':name==='ink._domainkey'?'DKIM':name==='@'&&/^v=spf1/i.test(value)?'SPF':'Custom'
  if(protocol!=='Custom'&&recordsFor(dnsId).some(x=>x.id!==id&&x.protocol===protocol))return error('Edit the existing '+protocol+' record instead.')
  const entry={domain:dnsId,name,type:f.type,value,ttl:+f.ttl,protocol,ok:false}
  if(r)Object.assign(r,entry);else data.records.push({...entry,id:data.serial++})
  return done(r?'DNS record updated':'DNS record added',name+' · '+domainBy(dnsId).name,'dns')
 }
 case 'removeRecord':data.records=data.records.filter(r=>r.id!==id);return done('DNS record deleted',domainBy(dnsId).name,'dns')
 case 'capacity':
  if(+f.capacity<Math.max(+f.limit,...data.users.map(u=>u.limit)))return error('Capacity must cover the largest individual mailbox limit.')
  for(const k of ['capacity','limit','threshold','retention'])data[k]=+f[k]
  return done('Storage settings saved',gb(data.capacity)+' total capacity','storage')
 case 'cleanup':{const old=data.trash;data.trash=0;return done('Cleanup completed',gb(old)+' reclaimed','storage')}
 case 'policy':data.policies[val]=!data.policies[val];return done('Policy updated',policies[val][0]+(data.policies[val]?' · Enabled':' · Disabled'),'security')
 case 'revoke':if(id===1)return;data.sessions=data.sessions.filter(s=>s.id!==id);return done('Session revoked','Device signed out','security')
 case 'host':if(!validHost(f.host.toLowerCase()))return error('Enter a valid hostname.');data.host=f.host.toLowerCase();return done('Hostname changed',data.host,'settings')
 case 'reset':configureHealth(false);scopeId=0;data=defaults();range='7';dnsId=1;closePanel();navigate('overview');toast('Demo reset');return
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b)act(b.dataset.act)
})
dialog.addEventListener('submit',e=>{e.preventDefault();submit(e.target)})
dialog.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()
})
document.addEventListener('input',({target:t})=>{
 if(t.id==='mailQuery'){mailQuery=t.value;$('#mailRows').innerHTML=mailResults()}
 if(t.id==='query'){query=t.value;page=1;$('#userRows').innerHTML=userTable()}
 if(t.id==='lookup')$('#results').innerHTML=searchResults(t.value)
})
document.addEventListener('change',({target:t})=>{
 if(!delegated&&t.name==='grantDomain'){
  dialog.querySelector('[name=member]').innerHTML=options(grantChoices(t.value))
  return
 }
 if(!t.id)return
 switch(t.id){
 case 'filter':filter=t.value;page=1;break
 case 'sort':sort=t.value;page=1;break
 case 'range':range=t.value;break
 case 'zone':if(delegated)return denyAccess();scopeId=dnsId=+t.value;break
 case 'scopeId':return setScope(t.value)
 case 'mailFilter':mailFilter=t.value;break
 case 'logFilter':logFilter=t.value;break
 default:return
 }
 render()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu&&!dialog.open){menu=false;render()}
 if(e.key==='/'&&!menu&&!dialog.open&&!e.target.matches('input,select,textarea')){e.preventDefault();act('search')}
})
// The domain-only offline build uses a fixed sample identity.
const demoAdminId=0
if(demoAdminId&&!enterDomain(demoAdminId,false))throw Error('Invalid demo administrator')
render()
