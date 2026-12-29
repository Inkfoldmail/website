'use strict'
// Demo personas only. A live server must derive this context from an authenticated
// session and filter records before they are returned to the client.
const domainPages=['overview','users','dns','aliases','forwarding','queue','delivery','quarantine','log']
const roleName=u=>({Owner:'Super admin',Admin:'Domain admin',Member:'Member'})[u.role]
let delegated=null
const allowedPage=key=>Object.hasOwn(titles,key)&&(!delegated||domainPages.includes(key))
const currentAdmin=()=>userBy(delegated?.actor||1)
const currentDomain=()=>domainBy(delegated.domain)
const canManage=u=>!!u&&(!delegated||u.domain===delegated.domain&&u.role==='Member')
const mayPreview=u=>u?.role==='Admin'&&u.state==='Active'
const roleLabel=()=>delegated?'Domain admin':'Super admin'
const pinnedDomain=()=>`<span class="boundDomain">${icon('lock-keyhole',14)}${esc(currentDomain().name)}</span>`
function denyAccess(){
 closePanel()
 toast('This action is outside your access.')
}
function enterDomain(actor,preview){
 if(delegated||!mayPreview(userBy(actor)))return false
 const root=data,domain=userBy(actor).domain
 const belongs=r=>r.domain===domain
 const users=root.users.filter(belongs)
 const ids=new Set(users.map(u=>u.id))
 const members=new Set(users.filter(u=>u.role==='Member').map(u=>u.id))
 // Cross-domain aliases, external destinations and privileged sources remain
 // under the super admin. Reserve their addresses to prevent duplicate rules.
 const reserved=new Set(),lockedSources=new Set()
 const aliases=root.aliases.filter(r=>{
  if(!belongs(r))return false
  if(ids.has(r.target))return true
  reserved.add(r.local)
  return false
 })
 const forwarding=root.forwarding.filter(r=>{
  if(!ids.has(r.source))return false
  if(members.has(r.source)&&ids.has(r.target))return true
  lockedSources.add(r.source)
  return false
 })
 const slice={users,aliases,forwarding,log:root.log.filter(e=>e[4]===domain)}
 for(const k of ['queue','delivery','quarantine','records'])slice[k]=root[k].filter(belongs)
 // Keep a merge callback only for a preview opened by the super admin.
 const merge=preview?()=>{
  for(const [key,original] of Object.entries(slice)){
   const rowKey=r=>key==='delivery'?r.event:r.id
   if(key==='log'){
    const added=data.log.length-original.length
    root.log.unshift(...data.log.slice(0,added))
    continue
   }
   const keys=new Set(original.map(rowKey))
   const edited=new Map(data[key].map(r=>[rowKey(r),r]))
   const retained=root[key].filter(r=>!keys.has(rowKey(r))||edited.has(rowKey(r)))
   root[key]=[...data[key].filter(r=>!keys.has(rowKey(r))),...retained.map(r=>edited.get(rowKey(r))||r)]
  }
  root.serial=data.serial
  return root
 }:null
 delegated={actor,domain,reserved,lockedSources,merge}
 data=structuredClone({...slice,domains:[domainBy(domain)],serial:root.serial,threshold:root.threshold,
  capacity:root.capacity,limit:root.limit,policies:{alerts:root.policies.alerts}})
 scopeId=dnsId=domain
 configureHealth(false)
 return true
}
function switchWorkspace(actor){
 if(actor){
  if(!enterDomain(actor,true))return denyAccess()
 }else{
  if(!delegated?.merge)return denyAccess()
  data=delegated.merge()
  delegated=null
  scopeId=0;dnsId=primaryDomain().id
 }
 closePanel();clearTimeout(toastTimer);$('#toast').textContent=''
 navigate(actor?'overview':'admins')
}
// All delegated commands and form submissions are denied by default. Check
// ownership against the scoped collection, never against the visible filter.
function permitted(key,val,fields){
 if(!delegated)return true
 if(!mayPreview(currentAdmin())||currentAdmin().domain!==delegated.domain)return false
 const id=+val,u=userBy(id)
 const local=k=>data[k].some(r=>r.id===id)
 const msg=()=>['queue','quarantine','delivery'].includes(view)&&data[view].some(r=>(r.event||r.id)===id)
 const rule=()=>['aliases','forwarding'].includes(view)&&(id===0||local(view))
 if(fields){
  switch(key){
  case 'user':return (id===0||canManage(u))&&+fields.domain===delegated.domain&&(!fields.role||fields.role==='Member')&&!delegated.reserved.has(fields.local?.trim().toLowerCase())
  case 'route':return rule()&&(view==='aliases'?
   +fields.domain===delegated.domain&&!!userBy(fields.target)&&!delegated.reserved.has(fields.local?.trim().toLowerCase()):
   canManage(userBy(fields.source))&&!delegated.lockedSources.has(+fields.source)&&data.users.some(x=>mailAddress(x)===fields.destination?.trim().toLowerCase()))
  case 'removeRoute':return rule()&&id>0
  case 'status':return canManage(u)
  case 'record':return dnsId===delegated.domain&&(id===0||local('records'))
  case 'removeRecord':return dnsId===delegated.domain&&local('records')
  case 'release':case 'discard':return local('quarantine')
  case 'drop':return local('queue')
  default:return false
  }
 }
 switch(key){
 case 'menu':case 'theme':case 'close':case 'about':case 'profile':case 'search':
 case 'attention':case 'newUser':case 'missing':case 'next':case 'prev':case 'mailFilter':
 case 'exportLog':case 'exportUsers':case 'newRecord':case 'check':return true
 case 'exitPreview':return !!delegated.merge
 case 'go':return allowedPage(val)
 case 'dns':return id===delegated.domain
 case 'user':return !!u
 case 'status':case 'remind':case 'resend':return canManage(u)
 case 'copy':case 'record':case 'removeRecord':return local('records')
 case 'use':case 'required':return Object.hasOwn(protocols,val)
 case 'route':return rule()
 case 'removeRoute':return rule()&&id>0
 case 'message':return msg()
 case 'retry':case 'hold':case 'resume':case 'drop':return local('queue')
 case 'release':case 'discard':return local('quarantine')
 case 'downloadMail':return view==='delivery'
 default:return false
 }
}
function administrators(){
 const admins=data.users.filter(u=>u.role==='Admin')
 const owner=userBy(1)
 return heading('Administrators','Assign access by mailbox domain and review each workspace.',primary('grant','Assign admin','user-round-plus'))+
 `<section class="card panel accessOwner">${identity(owner)}<div>${pill('Super admin','purple',false)}<small>All domains · Server settings</small></div>${pill('You','green',false)}</section>
 <section class="card panel adminList">${cardHead('Domain admins',pill(admins.length+' assigned','gray',false))}
 ${admins.map(u=>`<div class="adminRow">${identity(u)}<div class="adminScope">${icon('globe',16)}${esc(domainBy(u.domain).name)}</div>${statePill(u)}
 <div class="actions">${mayPreview(u)?button('preview:'+u.id,icon('eye',16)+'Preview','secondary'):button('user:'+u.id,'Manage','secondary')}${button('unassign:'+u.id,'Revoke','danger')}</div></div>`).join('')||empty('No domain admins assigned.')}</section>
 <section class="card panel scope">${tile('shield-check','purple')}<div><strong>What can a domain admin do?</strong><p>Manage members, DNS, local routing and mail flow within one domain. Only you can assign roles, manage other domains or change server policies. Preview actions update the same demo data.</p></div></section>`
}
function grantEditor(){
 const eligible=active().filter(u=>u.role==='Member'&&ready(domainBy(u.domain)))
 if(!eligible.length)return show('Assign domain admin','<p>An active member on a verified domain is required.</p>'+link('go:users','Manage users'))
 const domains=data.domains.filter(d=>eligible.some(u=>u.domain===d.id))
 const id=domains.find(d=>d.id===scopeId)?.id||domains[0].id
 show('Assign domain admin',pick('Hosted domain','grantDomain',domains.map(d=>[d.id,d.name]),id)+
 pick('Active member','member',grantChoices(id))+
 '<p>This member can manage mailboxes, DNS and mail flow for their own domain. Server settings and administrator access stay with you.</p>','grant','Assign admin')
}
const grantChoices=id=>active().filter(u=>u.role==='Member'&&u.domain===+id).map(u=>[u.id,u.name+' · '+mailAddress(u)])
function changeAdmin(u,grant,domain){
 if(delegated||!u||u.role!==(grant?'Member':'Admin'))return denyAccess()
 if(grant&&(u.state!=='Active'||u.domain!==+domain||!ready(domainBy(u.domain))))return error('Select an active member on this verified domain.')
 u.role=grant?'Admin':'Member'
 data.sessions=data.sessions.filter(s=>s.user!==u.id)
 done(grant?'Domain admin assigned':'Domain admin revoked',mailAddress(u),'admins',u.domain)
}
function domainSummary(){
 const domain=currentDomain(),users=active(),warnings=data.users.filter(overQuota)
 return heading(esc(domain.name),'Domain overview · '+esc(currentAdmin().name),primary('newUser','Add user'))+
 `<div class="metrics">${metric('Users',data.users.length,users.length+' active','users-round','purple','go:users')}
 ${metric('Mail queues',data.queue.length,data.queue.filter(r=>r.state==='Deferred').length+' deferred','inbox','blue','go:queue')}
 ${metric('Quarantine',data.quarantine.length,'Awaiting review','shield-alert','amber','go:quarantine')}
 ${metric('Storage',gb(usedMail()),warnings.length+' near quota','database','green','go:users')}</div>
 <div class="grid"><section class="card panel">${cardHead('Domain checks',link('go:dns','DNS records'))}
 ${Object.keys(protocols).map(k=>{
  const r=recordsFor(domain.id).find(r=>r.protocol===k)
  return button(r?'record:'+r.id:'required:'+k,tile('dns',r?.ok?'green':'amber')+`<span><strong>${k}</strong><small>${esc(r?.name||'Record missing')}</small></span>`+pill(r?.ok?'Pass':'Review',r?.ok?'green':'amber')+icon('chevron-right',16),'task')
 }).join('')}</section>
 <section class="card panel">${cardHead('Mailbox access')}
 ${settingRow('Two-step verification',users.length-mfaMissing().length+' of '+users.length+' active users enrolled',link('missing','Review'))}
 ${settingRow('Aliases',data.aliases.length+' local addresses',link('go:aliases','Manage'))}
 ${settingRow('Forwarding',data.forwarding.length+(data.forwarding.length===1?' local rule':' local rules'),link('go:forwarding','Manage'))}
 ${settingRow('Mail delivery',data.delivery.length+' events',link('go:delivery','Logs'))}</section>
 <section class="card panel">${cardHead('Recent activity',link('go:log','View all'))}${eventsList(data.log.slice(0,4))}</section>
 <section class="card panel">${cardHead('Needs attention',pill(attention().length,'amber',false))}${taskList(4)}</section></div>`
}
function workspaceBanner(){
 if(!delegated)return ''
 return `<div class="accessBar">${icon('shield-check',17)}<span><strong>${delegated.merge?'Domain admin preview':'Domain admin'}</strong><i> · </i>${esc(currentDomain().name)}</span>${delegated.merge?button('exitPreview','Exit preview','secondary'):''}</div>`
}
