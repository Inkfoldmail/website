async ([os,night])=>{
 const check=(expr,tag)=>{if(!expr)throw Error(tag+' '+(r.querySelector('#error')?.textContent||''))}
 platform=os;dark=night;motionOn=false;render()
 const r=Hub.root, find=sel=>r.querySelector(sel)
 const click=k=>{const btn=find('[data-act="'+k+'"]');check(btn,k);btn.click()}
 const ok=(values={})=>{
  const form=find('dialog form')
  check(form,'console form')
  for(const [k,v] of Object.entries(values))form.elements.namedItem(k).value=v
  form.querySelectorAll('input[type=checkbox]').forEach(el=>el.checked=true)
  check(form.checkValidity(),'bad form '+form.dataset.key);form.requestSubmit()
 }
 const send=(values={})=>{
  const f=$('#composeForm')
  check(f,'compose')
  for(const [k,v] of Object.entries(values))f.elements.namedItem(k).value=v
  check(f.checkValidity(),'client form');f.requestSubmit()
 }
 const num=Hub.available().length
 const domain='test'+num+'.example',local='member'+num
 action('office:overview');click('go:system');click('setup');ok()
 click('go:domains');click('addDomain');ok({domain})
 const d=+find('dialog form').dataset.key.split(':')[1]
 click('timeout:'+d);check(!Hub.dom(d).ready,'timeout')
 ok();check(Hub.dom(d).ready,'verification')
 click('go:accounts');click('invite');ok({name:'Alex Lee',local,domain:d})
 const uid=+find('dialog [data-act^="join:"]').dataset.act.split(':')[1]
 click('join:'+uid);ok()
 check(clientId===uid&&me.email===local+'@'+domain&&!Hub.shown(),'handoff')
 action('firstLetter');send({to:'hello+tag@inkfold.example',subject:'Letter '+num,body:'Knock knock'})
 check(current().destinations.includes(2),'alias delivery')
 action('member:2')
 check(clientId===2&&current()?.subject==='Letter '+num,'arrival')
 action('reply');send({body:'Welcome, Alex'})
 check(current().destinations.includes(uid),'return path')
 action('member:'+uid);check(current().body==='Welcome, Alex','reply arrived')
 action('office:personal');click('alias');ok({local:'post'})
 click('go:devices');click('link');ok({name:'Test phone'});click('revoke:1');ok()
 click('lock');click('recover');ok();click('go:inbox')
 action('member:1');action('office:overview');click('go:routes')
 find('[data-act^="approve:"]').click();ok();check(Hub.resolveRecipient('post@'+domain).id===uid,'approval')
 click('go:roles');click('grant');ok({target:uid});check(Hub.person(uid).role===1,'promotion')
 click('switch');click('as:'+uid);action('office:accounts')
 check(!find('[data-act="go:system"]')&&!find('[data-act="account:1"]')&&find('[data-act="account:'+uid+'"]'),'isolation')
 click('switch');click('as:1');action('office:roles')
 click('demote:'+uid);ok();check(!Hub.person(uid).role,'demote')
 click('go:queue');click('incoming');ok({who:uid,scenario:'offline'})
 click('incoming');ok({who:uid,scenario:'junk'});check(Hub.held()===2,'held')
 click('go:inbox');action('compose');send({to:'post@'+domain,subject:'Offline',body:'test draft'})
 check($('#composeForm')&&notice.textContent.includes('offline'),'offline blocked')
 action('saveDraft');check(current().box==='Drafts','offline draft')
 action('office:system');click('outage');check(!Hub.held(),'flush')
 click('go:inbox');action('member:'+uid)
 check(current().subject==='Your print is ready'&&mail.some(m=>m.box==='Spam'),'inbound')
 check(!mail.some(m=>m.id===0)&&!events.length,'personal state')
 action('member:1');action('office:accounts')
 click('account:'+uid);click('status:'+uid);ok()
 check(!Hub.resolveRecipient('post@'+domain),'suspension')
 click('account:'+uid);click('status:'+uid);ok()
 check(Hub.resolveRecipient('post@'+domain),'reactivate')
 click('go:inbox')
 check(mail.find(m=>m.id===0)?.subject==='A weekend in Kyoto','original state')
 return [os,night,'end to end passed']
}
