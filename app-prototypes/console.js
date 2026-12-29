'use strict'
// Self-contained design simulator. No network, production credentials or cryptography.
const Hub=(()=>{
const host=document.createElement('div')
host.id='office'
host.hidden=true
document.body.appendChild(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML='<link rel="stylesheet" href="console.css"><div id="app"></div><dialog aria-labelledby="dlg"></dialog><div id="toast" role="status"></div>'
const $=s=>root.querySelector(s),dlg=$('dialog')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
Object.assign(symbols,{calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',server:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6h.1M7 17h.1"/>',pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>'})
const ic=(k,n=18)=>k?`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[k]}</svg>`:''
const btn=(cmd,txt,k='',cls='',title='')=>`<button type="button" data-act="${esc(cmd)}" class="${cls}" ${title?`aria-label="${esc(title)}" title="${esc(title)}"`:''}>${ic(k)}${txt}</button>`
const tool=(cmd,k,t)=>btn(cmd,'',k,'tool',t)
const pill=(t,c='ok')=>`<span class="pill ${c}">${esc(t)}</span>`
const art=(file,cls='portrait')=>`<img alt="" class="${cls}" src="${asset(file)}">`
const ava=p=>art('p'+p.pic+'.webp')
const opt=(arr,v)=>arr.map(([id,name])=>`<option value="${esc(id)}" ${String(id)===String(v)?'selected':''}>${esc(name)}</option>`).join('')
const field=(label,key,value='',attrs='required')=>`<label>${label}<input name="${key}" value="${esc(value)}" ${attrs}></label>`
const pick=(label,key,arr,v)=>`<label>${label}<select name="${key}" required>${opt(arr,v)}</select></label>`
const help=s=>`<p class="help">${s}</p>`
const head=(t,s,action='')=>`<section class="heading"><div><h1>${t}</h1><p>${s}</p></div>${action}</section>`
const card=(name,content,more='',cls='')=>`<section class="card ${cls}"><div class="top"><h2>${name}</h2>${more}</div>${content}</section>`
const row=(icon,title,note,end='')=>`<div class="row">${icon}<div class="grow"><b>${title}</b><small>${note}</small></div>${end}</div>`
const tile=(k,c='lilac')=>`<span class="tile ${c}">${ic(k,20)}</span>`
const empty=t=>`<div class="empty">${art(reduced()?'mochi.webp':'portrait-mochi.webp','float')}<p>${esc(t)}</p></div>`
const roles=['Member','Domain admin','Super admin']
function seed(){
 const people=['Jamie Rivera','Hana Mori','Leo Bennett','Claire Wilson','Sofia Reyes','Ada Singh','Ken Ito','Lucy Walsh'].map((name,i)=>{
  const domain=[2,3,6].includes(i)?2:1
  return {id:i+1,name,domain,local:name.split(' ')[0].toLowerCase(),role:i===0?2:[3,4].includes(i)?1:0,pic:[9,0,1,5,3,4,8,2][i],state:'Active',limit:25,used:[8,6,12,7,9,4,11,3][i],devices:['This device','Phone'],aliases:[]}
 })
 people[1].aliases.push('hello')
 const letters=[]
 return {host:'mx.inkfold.example',vault:'Cedar',online:true,version:12,next:100,people,letters,
 domains:[{id:1,name:'inkfold.example',ready:true},{id:2,name:'northwind.example',ready:true}],
 log:[['Domain verified',2,'28 min ago'],['Alias activated',1,'42 min ago'],['Backup completed',0,'3 hr ago'],['Device linked',2,'Yesterday']],
 contacts:[],calendar:[],ticks:[],requests:[],backup:'Today, 03:00 UTC',traffic:[17,23,14,29,24,37,31,48,55,39,34,28,42,58,44,32,49,63,45,36,42,55,39,51]}
}
let db=seed(),actor=1,view='overview',night=false,menu=false,selected=20,q='',zone=0,toastClock,mode='open',currentDraft=0,composeTo=0,note=''
const person=id=>db.people.find(p=>p.id===+id),me=()=>person(actor),dom=id=>db.domains.find(d=>d.id===+id)
const address=p=>p.local+'@'+dom(p.domain).name
const owner=()=>me().role===2,admin=()=>me().role>0
const can=d=>owner()||me().role===1&&me().domain===d
const domains=()=>db.domains.filter(d=>can(d.id))
const users=()=>db.people.filter(p=>can(p.domain)&&(!zone||zone===p.domain))
const audit=()=>db.log.filter(e=>can(e[1]))
const log=(event,d=0)=>db.log.unshift([event,d,'Just now'])
const mailViews={personal:['My addresses','tag'],devices:['Devices & keys','lock-keyhole']}
const consoleViews={overview:['Overview','grid'],domains:['Domains & DNS','globe'],accounts:['Accounts','users-round'],roles:['Administrators','shield-check'],routes:['Addresses','tag'],storage:['Storage','archive'],security:['Security','lock-keyhole'],flow:['Mail flow','pulse'],queue:['Mail queue','clock-3'],audit:['Activity log','list'],system:['Installation','server']}
const isMail=()=>Object.hasOwn(mailViews,view)
const visible=k=>Object.hasOwn(mailViews,k)||admin()&&Object.hasOwn(consoleViews,k)&&(owner()||!['roles','system','security','queue'].includes(k))
const token=(n)=>n?`<span class="num">${n}</span>`:''
function nav(){
 const items=isMail()?mailViews:consoleViews
 return `<aside class="${menu?'open':''}"><div class="brand">${art(reduced()?'still.svg':'ori.svg','brandmark')}Inkfoldmail${tool('menu','x','Close menu')}</div>
 ${admin()?`<div class="tabs">${btn('go:overview','Admin','',!isMail()?'active':'')}${btn('go:inbox','Mail','',isMail()?'active':'')}</div>`:''}
 ${isMail()?btn('go:inbox','Return to mail','mail','primary compose'):`<div class="instance">${tile(owner()?'server':'globe')}<div><b>${owner()?esc(db.vault)+' vault':esc(dom(me().domain).name)}</b><small>${roles[me().role]}</small></div></div>`}
 <nav>${Object.entries(items).filter(([k])=>visible(k)).map(([k,[name,icon]])=>(['flow','contacts'].includes(k)?`<h4>${k==='flow'?'Operations':'My account'}</h4>`:'')+btn('go:'+k,esc(name)+(k==='routes'&&owner()?token(db.requests.length):''),icon,'nav '+(k===view?'chosen':''))).join('')}</nav>
 <div class="bottom">${btn('guide','Walkthrough','circle-help','nav')}${btn('switch',ava(me())+`<span class="grow"><b>${esc(me().name)}</b><small>Switch demo user</small></span>`+ic('chevrons-up-down',16),'','who')}</div></aside>${menu?btn('menu','','','shade','Close navigation'):''}`
}
function render(){
 if(host.hidden)return
 if(!visible(view))view=admin()?'overview':'inbox'
 const name=(isMail()?mailViews:consoleViews)[view][0]
 host.classList.toggle('dark',night)
 if(mode!=='open'){
  document.title='Locked · Inkfoldmail'
  $('#app').innerHTML=`<header class="closed"><div class="brand">${art(reduced()?'still.svg':'ori.svg','brandmark')}Inkfoldmail</div>${tool('theme',night?'sun':'moon','Toggle theme')}</header><main>${locked()}</main>`
  return
 }
 document.title=name+' · Inkfoldmail'
 $('#app').innerHTML=`${nav()}<div class="main" ${menu?'inert':''}><header>${tool('menu','menu','Open navigation')}<span class="crumb">${isMail()?'Mail':'Admin console'} ${ic('chevron-right',15)} <b>${name}</b></span>
 ${btn('switch','Demo user','users-round','demo')}${btn('guide','Guide','circle-help','guide')}${tool('theme',night?'sun':'moon','Toggle theme')}${tool('switch',null,'Switch demo user').replace('></button>','>'+ava(me())+'</button>')}</header>
 <main class="${isMail()?'mail':''}">${isMail()?(view==='personal'?personal():devices()):({overview,storage,security,queue,accounts,roles:admins,system,domains:dns,routes,flow,audit:activity})[view]()}</main></div>`
 $('.nav.chosen')?.setAttribute('aria-current','page')
}
function go(k){
 if(k==='inbox')return leave()
 if(!visible(k))return
 view=k;q='';menu=false;selected=0;zone=0
 close();render();host.scrollTop=0
}
function show(title,body,action='',cta='Continue',other=''){
 dlg.innerHTML=`<div class="dialogTitle"><h2 id="dlg">${title}</h2>${tool('close','x','Close')}</div><form data-key="${action}"><div class="detail">${body}<div role="alert" id="error"></div></div>${action?`<footer>${other||btn('close','Cancel','','outline')}<button class="primary" type="submit">${cta}</button></footer>`:''}</form>`
 if(!dlg.open)dlg.showModal()
 $('.detail').scrollTop=0
}
function close(){dlg.close();dlg.innerHTML=''}
function alertUser(t){clearTimeout(toastClock);$('#toast').textContent=t;toastClock=setTimeout(()=>$('#toast').textContent='',3000)}
function finish(s){close();render();alertUser(s)}
function fail(t){$('#error').textContent=t;$('#error').scrollIntoView({block:'nearest'})}
function guide(){
 show('Explore Inkfoldmail',help('Offline prototype · No real email, server, credentials or keys. Changes last until reload. Use the Demo user menu to switch roles.')+
 [owner()?['setup','Configure the edge and vault','server']:null,admin()?['invite','Invite a member and activate a device','user-round-plus']:null,['go:inbox','Return to the illustrated inbox','mail'],['switch','Switch users to read and reply','users-round'],['go:devices','Lock or recover this mailbox','lock-keyhole'],owner()?['go:system','Try a vault outage and recovery','pulse']:null,['reset','Reset demo data','rotate-ccw']].filter(Boolean).map(([cmd,t,k])=>btn(cmd,t,k,'choice')).join('')+
 help('This is a client design for the Rust edge and vault architecture. The admin API, signed approvals and message delivery are simulated. Use fictional data only.'))
}
function choose(){
 show('Switch demo user',help('Review a different identity. In production each person signs in on their own device.')+
 db.people.filter(p=>p.state==='Active').map(p=>btn('as:'+p.id,ava(p)+`<span class="grow"><b>${esc(p.name)}</b><small>${esc(address(p))}</small></span>`+pill(roles[p.role],p.role?'violet':'gray'),'','choice')).join(''))
}
function signIn(p){
 if(p?.state!=='Active')return
 actor=p.id;mode='open';currentDraft=0;note='';leave()
}
const stats=(name,val,sub,cmd,k,c)=>btn(cmd,`<span class="line">${tile(k,c)}${name}</span><strong>${val}</strong><small>${sub}</small>`,'','card stat')
const link=(cmd,text)=>btn(cmd,text+ic('chevron-right',14),'','link')
function events(limit=100){
 return audit().slice(0,limit).map(([name,id,t])=>row(tile(name.includes('Domain')?'globe':name.includes('Backup')?'archive':'shield-check','light'),esc(name),id?esc(dom(id).name):'Installation',`<small>${t}</small>`)).join('')||empty('No activity for this domain.')
}
function overview(){
 const active=users().filter(p=>p.state==='Active'), ds=domains()
 return `<section class="hero">${scene(night?'flight-night':'flight-day','Tsuru carrying Ori')}<div><div class="eyebrow">${owner()?'Installation overview':'Domain overview'}</div><h1>${owner()?'Welcome back, '+esc(me().name.split(' ')[0])+'.':esc(dom(me().domain).name)}</h1>
 <p>${owner()?db.online?'Your edge and vault are connected.':'The edge is holding inbound mail.':'Manage accounts and routing for this domain.'}</p><div class="actions">${btn('invite','Invite member','plus','primary')}${btn('go:inbox','Open mail','mail','outline')}</div></div></section>
 <div class="stats">${stats('Accounts',active.length,users().length-active.length+' inactive or invited','go:accounts','users-round','lilac')}
 ${stats('Domains',ds.length,ds.filter(d=>d.ready).length+' verified','go:domains','globe','blue')}
 ${stats('Addresses',active.reduce((a,p)=>a+p.aliases.length,0),'Active aliases','go:routes','tag','mint')}
 ${stats('Mail flow',owner()?db.online?'Online':'Buffering':'View',owner()?'Edge · Vault':'Domain totals','go:flow','pulse','gold')}</div>
 <div class="grid">${card('Mail flow',traffic(),link('go:flow','View details'))}
 ${card(owner()?'System status':'Domain status',owner()?status():domainRows(),link(owner()?'go:system':'go:domains','Manage'))}
 ${card('Recent activity',events(3),link('go:audit','View all'))}
 ${card('Quick actions',actions())}</div>`
}
function actions(){
 return [['invite','Invite member','user-round-plus'],['alias','Create an alias','tag'],['go:domains','Check domain DNS','globe'],['go:devices','Review my devices','smartphone']].map(([cmd,t,k])=>btn(cmd,t+ic('chevron-right',14),k,'choice')).join('')
}
function traffic(){
 const values=db.traffic.map(x=>owner()?x:me().domain===2?Math.ceil(x*.35):me().domain===1?x-Math.ceil(x*.35):0)
 const incoming=values.map((y,i)=>Math.round(y*.65)),out=values.map((y,i)=>y-incoming[i])
 for(const t of db.ticks){
  if(can(t.destination))incoming[23]++
  if(t.source&&can(t.source))out[23]++
 }
 const scale=144/Math.max(42,...incoming,...out)
 const total=a=>a.reduce((n,v)=>n+v,0)
 const line=(a,c)=>{const d=a.map((v,i)=>(i?'L':'M')+(i*24)+' '+(158-v*scale)).join(' ')
 return `<path d="${d}L552 160H0Z" fill="url(#${c})"/><path d="${d}" fill="none" stroke="var(--${c})" stroke-width="2.6" vector-effect="non-scaling-stroke"/>`}
 return `<div class="legend"><span>Received <b>${total(incoming)}</b></span><span>Sent <b>${total(out)}</b></span><small>24 hours</small></div><svg class="plot" role="img" aria-label="Mail volume over 24 hours" viewBox="0 0 552 161" preserveAspectRatio="none">
 <defs>${['purple','teal'].map(c=>`<linearGradient id="${c}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--${c})" stop-opacity=".24"/><stop offset="1" stop-color="var(--${c})" stop-opacity=".01"/></linearGradient>`).join('')}</defs>
 ${[10,47,84,121,158].map(y=>`<path d="M0 ${y}H552" stroke="var(--edge)" stroke-dasharray="4 5"/>`).join('')}${line(incoming,'purple')}${line(out,'teal')}</svg>
 <div class="ticks"><small>00:00</small><small>06:00</small><small>12:00</small><small>18:00</small><small>Now</small></div>`
}
function status(){
 return [['server','VPS edge','SMTP · Port 25','Online'],['lock-keyhole','Private vault','JMAP · HTTPS',db.online?'Connected':'Offline'],['shield-check','Edge link','EVP · Mutual pins',db.online?'Pinned':'Paused'],['archive','Backup',db.backup,'Complete']].map(([k,n,t,v])=>row(tile(k,'light'),n,t,pill(v,['Offline','Paused'].includes(v)?'warn':'ok'))).join('')
}


function domainRows(){
 return domains().map(d=>row(tile('globe','blue'),esc(d.name),db.people.filter(p=>p.domain===d.id).length+' accounts',btn('dns:'+d.id,d.ready?'Verified':'Review DNS',d.ready?'circle-check':'shield-alert',d.ready?'soft':'outline'))).join('')
}
const validHost=s=>s.length<150&&s.endsWith('.example')&&s.split('.').every(n=>/^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$|^[a-z0-9]$/.test(n))
function dns(){
 return head('Domains & DNS','Each domain routes incoming mail to the shared edge.',owner()?btn('addDomain','Add domain','plus','primary'):'')+card('Hosted domains',domainRows())+card('Diagnostics',help('The CLI checks public DNS. An unknown answer stays unverified. This demo uses sample records and performs no lookups.')+btn('dns:'+domains()[0].id,'Review records','globe','outline'))
}
function records(d){
 if(!d||!can(d.id))return
 show('DNS review',`<h3>${esc(d.name)}</h3>`+[['MX','10 '+db.host+'.'],['SPF','v=spf1 mx -all'],['DKIM','ink._domainkey · Demo public key'],['DMARC','v=DMARC1; p=quarantine']].map(([k,v])=>row('',k,esc(v),pill(d.ready?'Pass':d.timeout?'Unknown':'Unchecked',d.ready?'ok':'warn'))).join('')+
 help('Example records only. Never publish these values. A successful check simulates domain proof, owner approval and activation.')+(d.timeout?help('Resolver timed out. This domain remains pending. Run the check again to retry.'):'')+(d.ready?'':btn('timeout:'+d.id,'Simulate timeout','clock-3','outline')), 'verify:'+d.id,'Run demo check')
}
function memberRow(p,action){
 return row(ava(p),esc(p.name),esc(address(p)),`<span class="accountInfo">${pill(p.state,p.state==='Active'?'ok':'warn')}<small>${p.limit} GB limit</small></span>`+action)
}
function accounts(){
 return head('Accounts','Manage mailbox access, invitations and quota limits.',btn('invite','Invite member','plus','primary'))+
 card('Directory',users().map(p=>memberRow(p,btn('account:'+p.id,'Manage','','outline'))).join('')||empty('Invite the first member.'),owner()?`<select id="zone" aria-label="Filter domains">${opt([[0,'All domains'],...domains().map(d=>[d.id,d.name])],zone)}</select>`:'')
}
function admins(){
 return head('Administrators','Domain admins manage ordinary accounts and local requests. The owner controls the installation.',btn('grant','Assign admin','plus','primary'))+
 card('Role assignments',users().filter(p=>p.role).map(p=>row(ava(p),esc(p.name),p.role===2?'All domains':esc(dom(p.domain).name),pill(roles[p.role],'violet')+(p.role===1?btn('demote:'+p.id,'Revoke','','outline'):'<small>You</small>'))).join(''))+
 card('Privacy boundary',help('Administrators have no mailbox reader, personal device list or message-level delivery log. Use Switch demo user to preview another client session.'))
}
function invite(){
 const ds=domains().filter(d=>d.ready)
 if(!ds.length)return show('Verify DNS',help('A verified domain is needed first.')+link('go:domains','View domains'))
 show('Invite a member',field('Full name','name','','required maxlength="60" placeholder="Alex Kim"')+field('Mailbox name','local','','required maxlength="45" placeholder="alex"')+pick('Domain','domain',ds.map(d=>[d.id,d.name]),zone)+field('Mailbox quota in GB','limit',10,'type="number" min="1" max="100" required')+help('The member creates their keys on their own device. This demo sends no invitation.'),'invite','Create invitation')
}
function account(p){
 if(!p||!can(p.domain))return
 const edit=owner()||p.role===0
 const intro=row(ava(p),esc(p.name),esc(address(p)),pill(p.state))+help(roles[p.role])
 if(!edit)return show('Protected account',intro+help('Only the installation owner can change administrators.'))
 if(p.state==='Invited')return show('Pending invitation',intro+btn('join:'+p.id,'Accept on member device','smartphone','primary')+btn('cancel:'+p.id,'Cancel invitation','','danger'))
 show('Mailbox settings',intro+field('Quota in GB','limit',p.limit,'type="number" min="1" max="100" required')+help('The vault checks usage before it accepts a smaller quota.')+(p.role===1?help('Suspending an administrator also removes their role. Restoring the account grants member access only.'):'')+(p.role===2?'':btn('status:'+p.id,p.state==='Suspended'?'Restore access':'Suspend account','ban','danger')),'quota:'+p.id,'Save quota')
}
function join(p){
 if(!p||p.state!=='Invited'||!can(p.domain))return
 show('Set up your mailbox',art('ori.svg','float')+`<h3>${esc(address(p))}</h3>`+help('You are now previewing the recipient’s device. The real client verifies the invitation, registers a password with OPAQUE and creates keys locally.')+check('recovery','I saved the simulated recovery kit offline')+check('device','Trust this demo device and activate the mailbox'),'join:'+p.id,'Activate & sign in')
}
const check=(name,t)=>`<label class="check"><input type="checkbox" required name="${name}">${t}</label>`
const localName=s=>/^[a-z0-9][a-z0-9._-]{0,44}$/.test(s)&&!s.endsWith('.')&&!s.includes('..')
const taken=(name,d)=>db.people.some(p=>p.domain===d&&(p.local===name||p.aliases.includes(name)))||db.requests.some(r=>r.domain===d&&r.local===name)
function routes(){
 const items=users().flatMap(p=>p.aliases.map(a=>row(tile('tag'),esc(a+'@'+dom(p.domain).name),esc(address(p)),owner()||!p.role||p===me()?btn('stop:'+p.id+':'+a,'Disable','','outline'):pill('Protected','gray'))))
 return head('Addresses','Aliases receive new mail. Sending permission is separate.',btn('alias','Create alias','plus','primary'))+
 card('Local aliases',items.join('')||empty('No active aliases.'))+
 card('Owner approval',db.requests.filter(r=>can(r.domain)).map(r=>row(tile('clock-3','gold'),esc(r.local+'@'+dom(r.domain).name),esc(address(person(r.target))),owner()?btn('approve:'+r.id,'Review','','outline'):pill('Pending','warn'))).join('')||help('No pending requests. External forwarding is unavailable in this design.'))
}
function alias(){
 const list=isMail()?[me()]:users().filter(p=>p.state==='Active'&&(owner()||p.role===0))
 if(!list.length)return show('No available users',help('Invite an active member before creating an alias.'))
 show('New receiving alias',field('Alias name','local','','required placeholder="studio" maxlength="45"')+pick('Destination mailbox','target',list.map(p=>[p.id,address(p)]))+help('The alias uses the destination domain. This prototype routes changes through the owner for approval.'),'alias',owner()?'Approve alias':'Request approval')
}
function flow(){
 return head('Mail flow','Aggregate delivery signals. Only members can see individual messages.',owner()?btn('incoming','Simulate arrival','mail-plus','primary'):'')+
 `<div class="grid">${card('Throughput',traffic())}${card('Delivery policy',row(tile('shield-check'),'Inbound','SMTP · STARTTLS',pill('Port 25','gray'))+row(tile('lock-keyhole'),'Submission','Device-bound JMAP',pill('Sealed','violet'))+row(tile('archive'),'Edge spool','Waiting for vault commit',pill(owner()&&held()?held()+' waiting':db.online?'Clear':'Buffering',db.online?'ok':'warn'))+help('The edge classifies incoming mail before sealing. Each member reviews their own junk folder.'))}</div>`
}
function activity(){return head('Activity log','Administrative changes grouped by scope. Mail content and addresses are excluded.')+card('Recent changes',events())}
const held=()=>db.letters.filter(l=>l.folder==='spool').length
function system(){
 return head('Installation','Two separate hosts · Private client connection',btn('setup','Configure','settings-2','outline'))+
 `<div class="grid">${card('Connection checks',status()+(!db.online?row(tile('archive'),'Encrypted spool','Waiting for vault commit',pill(held()+' waiting','warn')):'')+help('Simulated status. An outage keeps this control panel available for the walkthrough.')+btn('outage',db.online?'Simulate vault outage':'Reconnect vault','pulse','primary'))}
 ${card('Signed configuration',row('','Edge host',esc(db.host))+row('','Vault name',esc(db.vault))+row('','Configuration','Revision '+db.version,pill('Demo only','violet'))+row('','Client access','Tailnet · JMAP over TLS'))}
 ${card('Backup & recovery',help('Use the operator CLI for a real signed backup or restore. This only checks a sample manifest.')+btn('backup','Test backup','archive','outline'))}
 ${card('Setup checklist',help('Review the hosts, confirm public DNS, invite a member and send a test letter.')+btn('guide','Open walkthrough','circle-help','outline'))}</div>`
}
function setup(){
 show('Pair edge and vault',field('VPS mail hostname','host',db.host)+field('Private vault label','vault',db.vault,'required maxlength="32"')+help('Use a fictional .example host. Production pairing uses a trusted owner device and checks both peers before activation.')+check('pin','Confirm the simulated peer pins and sign revision '+(db.version+1)),'setup','Apply demo setup')
}
function locked(){
 return `<section class="card gate">${art('kura.webp','house')}<h1>${mode==='out'?'Sign in to Inkfoldmail':'Mailbox locked'}</h1><p>${esc(address(me()))}</p>
 ${mode==='out'?help('Use the sample sign-in. Never enter a real password.')+btn('login','Simulate password sign-in','user-round','primary'):help('Signing in proves your identity. You need a trusted device or your recovery kit to read your mail.')+btn('unlock','Unlock on trusted device','lock-keyhole','primary')+btn('recover','Use a recovery kit','','link')}</section>`
}
function personal(){
 const p=me()
 return head('My addresses','Manage where you receive mail.',btn('alias','New alias','plus','primary'))+card('Primary address',row(ava(p),esc(p.name),esc(address(p)),pill('Active')))+card('Receiving aliases',p.aliases.map(a=>row(tile('tag'),esc(a+'@'+dom(p.domain).name),'Receive only',owner()||!p.role||p===me()?btn('stop:'+p.id+':'+a,'Disable','','outline'):pill('Protected','gray'))).join('')+db.requests.filter(r=>r.target===p.id).map(r=>row(tile('clock-3'),esc(r.local),'Awaiting owner approval',pill('Pending','warn'))).join('')||empty('No extra addresses.'))
}
function devices(){
 return head('Devices & keys','Only your devices can unlock your mailbox.',btn('lock','Lock mailbox','lock-keyhole','outline'))+card('Trusted devices',me().devices.map((n,i)=>row(tile(i?'smartphone':'monitor'),esc(n),i?'Linked device':'Current session',i?btn('revoke:'+i,'Revoke','','outline'):pill('Trusted'))).join(''),link('link','Link device'))+
 card('Recovery',help('A password reset does not decrypt your mail. Keep your recovery kit offline. An administrator cannot recover it for you.')+btn('recover','Practice recovery','rotate-ccw','outline'))+
 card('This session',row(ava(me()),esc(me().name),esc(address(me())),btn('logout','Sign out','','outline')))
}


function resolveRecipient(raw){
 const [local,domain]=raw.toLowerCase().trim().split('@'),base=local.split('+')[0]
 if(raw.split('@').length!==2||!localName(base)||!domain||!/^([^+]+)(\+[a-z0-9._-]+)?$/.test(local))return
 return db.people.find(p=>dom(p.domain).name===domain&&p.state==='Active'&&(p.local===base||p.aliases.includes(base)))
}
function incoming(){
 if(!owner())return
 const dest=db.people.filter(p=>p.state==='Active').map(p=>[p.id,address(p)])
 show('Simulate inbound mail',pick('Deliver to','who',dest,actor)+pick('Delivery scenario','scenario',[['normal','Normal delivery'],['junk','Classified as junk'],['offline','Vault disconnects before delivery']])+help('The edge receives an example message and seals it for the selected mailbox.'),'incoming','Simulate arrival')
}
function confirmBox(title,text,cmd,cta){show(title,help(text),cmd,cta)}
function act(cmd){
 const [k,v,a]=cmd.split(':'),id=+v,p=person(id)
 if(mode!=='open'&&!['theme','login','unlock','recover','close'].includes(k))return alertUser('Unlock the mailbox first.')
 switch(k){
 case 'menu':menu=!menu;return render()
 case 'theme':night=!night;return render()
 case 'close':return close()
 case 'guide':return guide()
 case 'switch':return choose()
 case 'as':if(p?.state==='Active')signIn(p);return

 case 'go':return go(v)
 case 'reset':return confirmBox('Reset this demo?','Restore sample accounts and remove all changes from this tab.','reset','Reset demo')
 case 'invite':if(admin())invite();return
 case 'account':return account(p)
 case 'cancel':case 'status':if(p&&can(p.domain)&&p.role!==2&&(owner()||!p.role))confirmBox('Change access?',esc(address(p))+' · '+(k==='cancel'?'Cancel the unused invitation.':p.state==='Suspended'?'Restore access.':'End active sessions and stop new sign-ins.'),cmd,'Confirm');return
 case 'join':return join(p)
 case 'timeout':if(owner()&&dom(id)&&!dom(id).ready){dom(id).timeout=true;records(dom(id))}return
 case 'dns':return records(dom(id))
 case 'addDomain':if(owner())show('Add domain',field('Domain name','domain','','required maxlength="148" placeholder="studio.example"')+help('Use a .example domain. Verify its DNS before inviting members.'),'addDomain','Add domain');return
 case 'grant':if(owner()){
  const list=db.people.filter(u=>u.state==='Active'&&!u.role&&dom(u.domain).ready)
  if(!list.length)return show('Assign admin',help('No eligible active members.'))
  show('Assign domain admin',pick('Active member','target',list.map(u=>[u.id,address(u)]))+help('Access applies only to the domain of this mailbox. It does not grant permission to read member mail.'),'grant','Assign admin')
 }return
 case 'demote':if(owner()&&p?.role===1)confirmBox('Revoke admin access?',esc(p.name)+' will remain a member. Admin sessions will end.',cmd,'Revoke');return
 case 'alias':return alias()
 case 'approve':if(owner()&&db.requests.some(r=>r.id===id))show('Review alias',help('Approve this new receiving address with the simulated owner key?')+btn('reject:'+id,'Reject request','','danger'),cmd,'Approve');return
 case 'reject':if(owner()){const r=db.requests.find(r=>r.id===id);if(!r)return;log('Alias declined',r.domain);db.requests=db.requests.filter(r=>r.id!==id);finish('Request declined')}return
 case 'stop':if(p&&(actor===id||can(p.domain)&&(owner()||!p.role)))confirmBox('Disable this alias?',esc(a)+' will stop receiving new mail. Existing letters stay in the mailbox.',cmd,'Disable');return
 case 'setup':if(owner())setup();return
 case 'backup':if(owner())confirmBox('Test a backup','Simulate a signed manifest and check it against the current installation. No real files will be written.','backup','Run demo');return
 case 'outage':if(owner()){
  db.online=!db.online
  if(db.online)releaseSpool()
  log(db.online?'Vault reconnected':'Vault disconnected');finish(db.online?(held()?'Some mail is still waiting. Check mailbox limits and access.':'Spool replay complete'):'Vault offline · sample controls remain available')
 }return
 case 'incoming':return incoming()
 case 'logout':leave();return action('signOut')
 case 'lock':mode='locked';menu=false;return finish('Mailbox closed')
 case 'login':mode='locked';return render()
 case 'unlock':mode='open';return go('inbox')
 case 'link':return show('Link device',field('Demo device name','name','','required maxlength="30"')+check('match','The code matches on both demo devices'),'link','Approve device')
 case 'revoke':if(id>0&&me().devices[id])confirmBox('Remove device?',esc(me().devices[id])+' will be removed. A lost device also needs a recovery reset.',cmd,'Remove');return
 case 'recover':return show('Recovery rehearsal',help('Use a sample recovery kit. Never type recovery words here. Other devices will need to be linked again.')+check('stored','Use the simulated offline recovery kit'),'recover','Reset demo devices')
 }
}


function submit(form){
 const f=Object.fromEntries(new FormData(form)),[k,v,a]=form.dataset.key.split(':'),id=+v,p=person(id),d=dom(id),target=person(f.target)
 if(mode!=='open'&&!['recover','reset'].includes(k))return close()
 switch(k){
 case 'reset':return location.reload()
 case 'setup':if(owner()){
  if(!validHost(f.host.trim().toLowerCase())||!f.vault.trim())return fail('Use a .example hostname and vault name.')
  db.host=f.host.toLowerCase().trim();db.vault=f.vault.trim();db.version++;log('Configuration signed');finish('Demo configuration applied')
 }return
 case 'verify':if(d&&can(id)){d.ready=true;d.timeout=false;log('Domain verified',id);finish('Sample checks passed')}return
 case 'addDomain':if(owner()){
  const name=f.domain.trim().toLowerCase()
  if(!validHost(name)||db.domains.some(x=>x.name===name))return fail('Use a unique .example domain.')
  if(db.domains.length>=20)return fail('Demo domain limit reached.')
  const x={id:db.next++,name,ready:false};db.domains.push(x);log('Domain added',x.id);render();records(x)
 }return
 case 'invite':if(can(+f.domain)&&dom(f.domain)?.ready){
  const local=f.local.trim().toLowerCase()
  if(!localName(local)||!f.name.trim()||taken(local,+f.domain))return fail('Enter a name and an unused mailbox address.')
  if(db.people.length>=250)return fail('Demo account limit reached.')
  const u={id:db.next++,name:f.name.trim(),domain:+f.domain,local,role:0,pic:6,state:'Invited',limit:+f.limit,used:0,devices:[],aliases:[]}
  db.people.push(u);log('Member invited',u.domain);zone=0;render();account(u)
 }return
 case 'join':if(p?.state==='Invited'&&can(p.domain)){p.state='Active';p.devices=['This device'];log('Member enrolled',p.domain);signIn(p);welcomeMember()}return
 case 'quota':if(p&&can(p.domain)&&(owner()||!p.role)){
  if(+f.limit<p.used)return fail('That limit is below current usage.')
  p.limit=+f.limit;releaseSpool();log('Quota changed',p.domain);finish('Quota updated')
 }return
 case 'cancel':case 'status':if(p&&can(p.domain)&&p.role!==2&&(owner()||!p.role)){
  if(k==='cancel'&&p.state==='Invited')db.people=db.people.filter(x=>x!==p)
  else if(k==='status'&&p.state!=='Invited'){
   p.state=p.state==='Active'?'Suspended':'Active'
   if(p.state==='Suspended'&&p.role===1){p.role=0;log('Admin role removed',p.domain)}
  }
  releaseSpool();log('Access changed',p.domain);finish('Access updated')
 }return
 case 'grant':case 'demote':{
  const u=k==='grant'?target:p
  if(owner()&&u?.role===(k==='grant'?0:1)&&(k==='demote'||u.state==='Active')){u.role=k==='grant'?1:0;log('Admin role changed',u.domain);finish('Role updated')}
  return
 }
 case 'alias':if(target&&target.state==='Active'&&(target===me()||can(target.domain)&&(owner()||!target.role))){
  const local=f.local.toLowerCase().trim()
  if(!localName(local)||taken(local,target.domain))return fail('Choose an unused alias name.')
  if(owner())target.aliases.push(local)
  else db.requests.push({id:db.next++,domain:target.domain,local,target:target.id})
  log(owner()?'Alias activated':'Alias requested',target.domain);finish(owner()?'Alias activated':'Sent for owner approval')
 }return
 case 'approve':if(owner()){
  const r=db.requests.find(r=>r.id===id)
  if(!r||person(r.target)?.state!=='Active')return fail('The destination must be active.')
  person(r.target).aliases.push(r.local);db.requests=db.requests.filter(x=>x!==r);log('Alias activated',r.domain);finish('Alias activated')
 }return
 case 'stop':if(p&&(actor===id||can(p.domain)&&(owner()||!p.role))){p.aliases=p.aliases.filter(x=>x!==a);log('Alias disabled',p.domain);finish('Alias disabled')}return
 case 'incoming':if(owner()&&person(f.who)?.state==='Active'){
  const offline=!db.online||f.scenario==='offline'
  if(offline)db.online=false
  db.letters.unshift({id:db.next++,from:+f.who===2?3:2,to:+f.who,subject:'Your print is ready',body:'The new prints are ready for collection at the studio. See you on Saturday!',time:'Now',incoming:true,junk:f.scenario==='junk',folder:offline?'spool':f.scenario==='junk'?'junk':'inbox',unread:true})
  db.ticks.push({destination:person(f.who).domain});if(!offline)releaseSpool();finish(offline?'Sealed mail held at the edge. Reconnect in Installation.':db.letters.some(l=>l.to===+f.who)?'Waiting for mailbox access or space.':'Sample arrival processed.')
 }return
 case 'backup':if(owner()){db.backup='Just now';log('Backup completed');finish('Demo manifest checked')}return
 case 'link':if(!f.name.trim()||me().devices.includes(f.name.trim()))return fail('Choose a unique device name.')
 me().devices.push(f.name.trim());log('Device linked',me().domain);return finish('Device linked')
 case 'revoke':if(id>0){me().devices.splice(id,1);log('Device removed',me().domain);finish('Device removed')}return
 case 'recover':me().devices=['This device'];mode='open';log('Device reset',me().domain);go('devices');return alertUser('Recovery rehearsal complete')
 }
}
matchMedia('(min-width:961px)').addEventListener('change',()=>{if(menu){menu=false;render()}})
root.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b.dataset.act)})
dlg.addEventListener('submit',e=>{e.preventDefault();submit(e.target)})
dlg.addEventListener('cancel',e=>{e.preventDefault();close()})

root.addEventListener('change',e=>{if(e.target.id==='zone'){zone=+e.target.value;render()}})
root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&menu&&!dlg.open){menu=false;render()}})

function storage(){
 const list=users(), capacity=list.reduce((sum,p)=>sum+p.limit,0)
 return head('Storage','Mailbox limits by domain. Only members see their own usage.')+
 card('Allocated limits',domains().map(d=>{
  const total=list.filter(p=>p.domain===d.id).reduce((n,p)=>n+p.limit,0)
  return row(tile('archive'),esc(d.name),`<progress max="${capacity||1}" value="${total}"></progress>`,`<b>${total} GB</b>`)
 }).join(''),pill(capacity+' GB allocated','violet'))+
 card('Mailbox limits',list.map(p=>memberRow(p,btn('account:'+p.id,'Manage','','outline'))).join(''))
}
function security(){
 return head('Security','Review access, signing and transport protections.',btn('go:audit','Activity log','list','outline'))+
 `<div class="grid">${card('Private access',art('kura.webp','float')+
 row(tile('shield-check'),'Sign-in','OPAQUE · Device proof',pill('DPoP'))+
 row(tile('lock-keyhole'),'Vault','Private network',pill('JMAP · TLS'))+
 row(tile('users-round'),'Administrators','Domain-scoped grants',link('go:roles','Review')))}
 ${card('Delivery checks',row(tile('server'),'Mail exchange','SMTP · Port 25',pill('STARTTLS'))+
 row(tile('shield-check'),'Sender authentication','Per-domain policy',pill('SPF · DKIM · DMARC','violet'))+
 domainRows()+help('Sample status only. Sender checks on individual letters are visible to the recipient.'))}</div>`
}
function queue(){
 return head('Mail queue','Spool totals only. Content and delivery details stay private.',btn('incoming','Simulate arrival','mail-plus','primary'))+
 `<div class="grid">${card('Inbound spool',held()?row(tile('archive'),'Waiting for commit','Encrypted on the edge',pill(held()+' pending','warn')):empty('The queue is clear.'))}
 ${card('Edge to vault',status()+btn('outage',db.online?'Simulate vault outage':'Reconnect vault','pulse','primary'))}</div>`
}
function releaseSpool(){
 if(!db.online)return
 db.letters=db.letters.filter(l=>{
  const target=person(l.to)
  if(target.state!=='Active'||target.used>=target.limit){l.folder='spool';return true}
  acceptInbound(target,person(l.from),l)
  return false
 })
}
function leave(){
 close();menu=false;host.hidden=true;$('#app').replaceChildren()
 document.querySelector('#stage').inert=false
 return switchClient(me(),night)
}
function open(k){
 if(!visible(k))return
 night=dark;menu=false;mode='open'
 host.hidden=false
 document.querySelector('#stage').inert=true
 go(k)
 host.focus({preventScroll:true})
}
function register(name,local,domain){
 const d=db.domains.find(d=>d.name===domain&&d.ready)
 if(!d||taken(local,d.id)||!localName(local)||db.people.length>=250)return
 const p={name,local,id:db.next++,domain:d.id,state:'Active',role:0,devices:['This device'],limit:10,used:0,aliases:[],pic:6}
 db.people.push(p);log('Member enrolled',p.domain)
 return p
}
host.tabIndex=-1
return {open,me,address,dom,person,can,register,resolveRecipient,releaseSpool,roles,admin,
 available:()=>db.people.filter(p=>p.state==='Active'),
 ready:()=>db.domains.filter(d=>d.ready),
 config:()=>({host:db.host,vault:db.vault,online:db.online}),
 exists:domain=>db.domains.some(d=>d.name===domain),
 reserved:(local,domain)=>taken(local,domain),
 shown:()=>!host.hidden,role:()=>roles[me().role],
 switchTo:id=>{const p=person(id);if(p?.state==='Active'){night=dark;signIn(p)}},
 arrival:(d,source)=>db.ticks.push({destination:d,source}),
 held,root}
})()
