// Scenarios run in a fresh, independent sample installation on each selection.
async function previewPage(name,os,night,steps){
 platform=os;dark=night
 go('mail');render()
 const adminAct=cmd=>{
  const btn=Hub.root.querySelector('[data-act="'+cmd+'"]')
  if(!btn)throw Error('Unavailable in this role: '+cmd)
  btn.click()
 }
 const officeForm=data=>{
  const f=Hub.root.querySelector('dialog form')
  for(const [k,v] of Object.entries(data))f.elements.namedItem(k).value=v
  f.requestSubmit()
 }
 if(name==='no-results'){query='zzzz';selected=undefined;render()}
 if(name==='verify-mail')candidate={id:'home',name:'Alex Lee',local:'alex',domain:'inkfold.example',otp:true}
 if(name==='ready'){
  const u=Hub.register('Alex Lee','alex','inkfold.example')
  candidate=identity(u)
 }
 for(const step of steps){
  if(step.startsWith('@'))adminAct(step.slice(1))
  else action(step)
 }
 if(name==='send'||name==='incoming')return
 if(name==='accept'||name==='pending'){
  officeForm({name:'Alex Lee',local:'alex',domain:1,limit:10})
  if(name==='accept')adminAct(Hub.root.querySelector('dialog [data-act^="join:"]').dataset.act)
 }
 if(name==='timeout'){
  officeForm({domain:'studio.example'})
  adminAct(Hub.root.querySelector('dialog [data-act^="timeout:"]').dataset.act)
 }
 if(name==='approval'){
  officeForm({local:'letters',target:2})
  Hub.switchTo(1);Hub.open('routes');adminAct(Hub.root.querySelector('[data-act^="approve:"]').dataset.act)
 }
 if(name==='buffering'){
  officeForm({who:2,scenario:'offline'})
 }
 if(name==='ori-results'||name==='ori-recap'){
  const q=searchExamples[0]
  oriFinder(q,oriRank(q))
  if(name==='ori-recap')localSummary()
 }
 if(name==='rules'||name==='rule'){
  if(name==='rules')action('rule')
  const f=$('#ruleForm')
  f.elements.name.value='Travel plans';f.elements.match.value='Hana';f.elements.effect.value='L2'
  if(name==='rules')f.requestSubmit()
 }
 if(name==='recurrence'){
  const f=$('#eventForm')
  f.elements.title.value='Design catch-up'
  f.elements.who.value='1';f.elements.who.dispatchEvent(new Event('change',{bubbles:true}))
  f.elements.invite.checked=true;f.elements.repeat.value='week'
  f.elements.repeat.dispatchEvent(new Event('change',{bubbles:true}))
 }
 if(name==='formatting'){
  const f=$('#composeForm')
  f.elements.to.value='hana@inkfold.example'
  f.elements.subject.value='Our Kyoto weekend'
  f.elements.body.value='Hi Hana,\n\n**Friday at 2 PM** works for me. Let’s make time for *Nishiki Market* and a walk by the river.\n\nWarmly,\nJamie'
  action('format:preview')
 }
 if(name==='series'){
  storeEvent({day:today,title:'Studio review',label:1,start:'14:00',duration:30,who:1},{repeat:'week',count:5})
  action('event:'+events.at(-1).id);action('deleteEvent')
 }
 if(name==='sealed'||name==='opened'){
  const f=$('#composeForm')
  f.elements.subject.value='The weekend itinerary'
  f.elements.body.value='Let’s meet by the river at 10 AM. I’ll bring the train tickets and a map of Kyoto.'
  if(!crypto.subtle){toast('Open over localhost for this browser’s encryption demo.');return}
  motionOn=false
  await sealMessage(f)
  motionOn=true
  action('useAccount:work')
  const m=listMail().find(m=>m.sealed)
  if(!m)return
  action('read:'+m.id)
  if(name==='opened')await openSealed(current())
 }
 if(name==='thinking'&&!reduced())respond('Summarize this letter',true)
}
