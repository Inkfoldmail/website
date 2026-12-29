// Self-hosted client onboarding. All identities, protocol results and codes
// are fixtures. No credentials, DNS requests or server connections are made.
const server={host:'mail.example.com',domain:'example.com',imap:993,smtp:465,dav:443,inviteOnly:true}
let users=[{name:'Jamie Rivera',local:'jamie.rivera',id:'home',otp:true,verified:true}]
let activeUser=users[0],candidate=activeUser,accessPage='',recovery=false,authError=''
let otherDevices=['Living room · Tablet','Studio · Laptop']
let appTokens=[]
const userAddress=u=>u.local+'@'+(u.domain||server.domain)
const pill=(text,kind='')=>`<span class="protocol ${kind}">${esc(text)}</span>`
const protectedPill=text=>`<span class="protocol good">${ic('shield-check',13)}${esc(text)}</span>`
const badges=(...items)=>`<div class="badges">${items.join('')}</div>`
function messageSecurity(m){
 const status=m.sealed?'AES-GCM':m.box==='Drafts'?'Draft':m.box==='Spam'?'Review sender':'TLS 1.3'
 const kind=m.box==='Spam'?'caution':m.sealed?'good':''
 return btn('mailTrust',pill(status+(m.sealed||m.box==='Drafts'?'':' · Demo'),kind)+ic('chevron-right',13),'trust','View message security')
}
function mailSecurity(m){
 const spam=m.box==='Spam'
 const draft=['Drafts','Scheduled'].includes(m.box)
 const checks=[['SPF','Sending server authorization'],['DKIM','Message signature'],['DMARC','Domain alignment']]
 show('Message security',callout(m.sealed?'Locally encrypted body':draft?'Awaiting delivery':spam?'Check this sender':'Transport security',draft?'No server delivery yet.':'Example protocol results · No live server check.','kura')+
 (draft?'':`<div class="securityRow"><span>Mail transport<small>Server connection</small></span>${protectedPill('TLS 1.3')}</div>`)+
 (!m.out&&!draft?checks.map(([key,title])=>`<div class="securityRow"><span>${key}<small>${title}</small></span>${pill(spam?'Unknown':'Pass',spam?'caution':'good')}</div>`).join(''):'')+
 `<p class="explain">${m.sealed?'The body uses AES-GCM and per-address RSA-OAEP keys in this session. Headers and files are readable.':'Transport encryption protects a connection. It does not seal your message from end to end.'}</p>`+
 option('privacyLab','lock-keyhole','About encrypted mail'))
}
function serverFields(){
 return field('Private vault endpoint','host',Hub.config().host,'text','readonly')+select('Verified domain','domain',Hub.ready().map(d=>[d.name,d.name]),server.domain)+badges(pill('JMAP · TLS'),pill('OPAQUE'),pill('DPoP'),pill('Invite only'))
}
function saveServer(data){
 if(!Hub.ready().some(d=>d.name===data.domain))return false
 server.host=Hub.config().host;server.domain=data.domain
 return true
}
function serverReview(){
 const rows=[['Mailbox','JMAP over TLS','Tailnet'],['Authentication','OPAQUE','DPoP'],['Public mail','SMTP · Port 25','STARTTLS'],['Edge to vault','EVP','Mutual pins'],['Calendar & contacts','This device','Local']]
 return callout(Hub.config().host,'Demo connection · '+server.domain,'kura')+
 rows.map(([title,protocol,security])=>`<div class="securityRow"><span>${title}<small>${protocol}</small></span>${protectedPill(security)}</div>`).join('')+
 '<small class="testNote">Simulated status. No server or certificate has been contacted.</small>'
}
function securityPanel(){
 show('Account & security',callout(activeUser.name,userAddress(activeUser),'kura')+
 badges(pill('Demo account'),pill(activeUser.otp?'2FA on':'2FA off',activeUser.otp?'good':'caution'))+
 option('serverStatus','globe','Mail server & protocols')+option('office:devices','lock-keyhole','Trusted devices & recovery')+option('office:personal','tag','My addresses')+
 option('secondFactor','shield-check','Two-step verification',activeUser.otp)+
 option('sessions','smartphone','Sessions & app passwords')+
 option('devices','refresh-cw','Devices & sync')+
 option('login','circle-user-round','Sign in to another account')+
 option('register','user-round-plus','Register a mailbox')+
 option('signOut','lock-keyhole','Sign out of demo'))
}
function sessionsPanel(){
 show('Sessions & app passwords',`<div class="securityRow"><span>${platforms[platform]} · This session<small>Simulated device list</small></span>${pill('Current','good')}</div>`+
 otherDevices.map((d,i)=>`<div class="securityRow"><span>${esc(d)}</span>${btn('revoke:'+i,'Sign out','textlink')}</div>`).join('')+
 '<h3 class="miniTitle">App passwords</h3>'+
 appTokens.map((n,i)=>`<div class="securityRow"><span>${esc(n)}<small>Demo only</small></span>${btn('removeToken:'+i,'Revoke','textlink')}</div>`).join('')+
 option('addToken','plus','Create demo app password')+option('securityCenter','chevron-left','Account & security'))
}
function authScreen(step,error=''){
 accessPage=step
 if(delivery)finishDelivery()
 clearTimeout(timer);clearTimeout(thinkingTimer);notice.innerHTML='';undo=null
 modal='auth';app.inert=true;$('#chooser').inert=true
 const user=candidate||activeUser
 const code=step==='verify'?'246810':step==='confirm'?'135790':'884422'
 const headings={login:['Welcome back','Sign in to your self-hosted mailbox.'],register:['Create your mailbox','Join '+server.domain+' on your own mail server.'],verify:['One more step','Enter the demo authenticator code for '+userAddress(user)+'.'],confirm:['Verify your mailbox','Complete the example invitation for '+userAddress(user)+'.'],recover:['Recover access','Try the demo code. Recovering sign-in access leaves mailbox keys locked.'],reset:['Reset your password','Confirm the simulated reset for '+userAddress(user)+'.'],setup:['Your mail server','Choose how the app connects to your server.'],review:['Review connections','Check the private connection and security settings.'],ready:['Your mailbox is ready',userAddress(user)+' is ready to use in this demo.']}
 const [title,description]=headings[step]
 const link=(act,label)=>btn('auth:'+act,label,'textlink')
 const username=`<label>Mailbox name<div class="username"><input name="local" value="${step==='register'?'':esc(user.local)}" autocomplete="off" placeholder="alex" maxlength="45" required pattern="[a-zA-Z0-9._\\-]+"><span>@${esc(server.domain)}</span></div></label>`
 const dummy=`<label>Demo password<input readonly type="password" aria-label="Demo password" value="demo-only-inkfold" autocomplete="off"></label>`
 let fields='',cta='',after=''
 if(step==='login'){
  fields=`<div class="endpoint">${ic('globe',17)}<span>${esc(server.host)}</span>${link('setup','Change')}</div>${username}${dummy}`
  cta='Sign in';after=link('recover','Recover access')+link('register','Create account')
 }else if(step==='register'){
  fields=field('Display name','display','','text','required autocomplete="off" maxlength="60" placeholder="Alex Lee"')+username+dummy+
   (server.inviteOnly?field('Server invitation · Try INKFOLD','invite','','text','required autocomplete="off" placeholder="INKFOLD"'):'')+flag('otp','Use two-step verification',true)
  cta='Register mailbox'
 }else if(step==='setup'){
  fields=serverFields();cta='Review configuration'
 }else if(step==='review'){
  fields=serverReview();cta='Continue to sign in';after=link('setup','Edit configuration')
 }else if(step==='ready'){
  fields=badges(protectedPill('Mailbox created'),pill(user.otp?'2FA enabled':'2FA off'))
  cta='Open inbox'
 }else if(step==='reset'){
  fields=dummy+flag('confirm','Use the new sample password');cta='Confirm reset'
 }else{
  fields=(step==='recover'?username:'')+field('Demo code · '+code,'code','','text','inputmode="numeric" maxlength=6 required autocomplete="off" placeholder="6 digits"')+btn('fillCode:'+code,'Use demo code','secondary')
  cta=step==='recover'?'Verify recovery code':'Verify'
  if(step==='verify')after=link('recover','Use recovery instead')
 }
 if(step!=='login'&&step!=='ready')after+=link('login','Back to sign in')
 panel.innerHTML=`<div class="gate" role="dialog" aria-modal="true" aria-label="${title}"><div class="gateBox">
  <div class="gateArt">${scene(dark?'flight-night':'flight-day')}<span>${brand()}</span></div>
  <div class="authBody"><div class="authHead">${brand()}${btn('authTheme',ic(dark?'sun':'moon'),'tool',dark?'Day mode':'Night mode')}</div>
  <h1>${title}</h1><p>${esc(description)}</p>
  <form autocomplete="off" id="accessForm">${fields}${badges(pill('Demo only'),pill('No real credentials'))}${error?`<small class="error" role="alert">${esc(error)}</small>`:''}${submit(cta)}</form>
  <div class="authLinks">${after}</div>
  ${step==='login'?btn('enterDemo','Explore the sample inbox '+ic('chevron-right',16),'secondary explore'):''}
  </div></div></div>`
}
function accessError(msg){
 const form=$('#accessForm')
 let alert=form.querySelector('.error')
 if(!alert){alert=document.createElement('small');alert.className='error';alert.setAttribute('role','alert');form.insertBefore(alert,form.lastElementChild)}
 alert.textContent=msg
}
function openUser(user){
 const u=Hub.person(user.member)
 if(u?.state!=='Active')return accessError('This sample mailbox is unavailable.')
 Hub.switchTo(u.id)
 openBox('Inbox')
}
function submitAccess(d){
 const principal=Hub.available().find(u=>u.local===d.local?.toLowerCase()&&Hub.dom(u.domain).name===server.domain)
 const matched=principal?identity(principal):null
 switch(accessPage){
 case 'login':case 'recover':
  if(!matched)return accessError('Check the mailbox and domain, or try the sample inbox.')
  candidate=matched
  if(accessPage==='login')return matched.otp?authScreen('verify'):openUser(matched)
  if(d.code!=='884422')return accessError('Use the displayed example recovery code.')
  return authScreen('reset')
 case 'reset':
  if(!d.confirm)return accessError('Confirm the reset to continue.')
  return authScreen('login','Demo password reset. You can sign in.')
 case 'setup':return saveServer(d)?authScreen('review'):accessError('Use a valid server host and domain without a path.')
 case 'review':return authScreen('login')
 case 'register':
  if(server.inviteOnly&&d.invite.toUpperCase()!=='INKFOLD')return accessError('Use the invitation INKFOLD for this demo.')
  if(matched||accounts.some(a=>a.email===d.local.toLowerCase()+'@'+server.domain))return accessError('That mailbox is taken. Try a different name.')
  if(!d.display.trim())return accessError('Enter a display name.')
  candidate={id:'home',name:d.display.trim(),local:d.local.toLowerCase(),otp:!!d.otp,domain:server.domain}
  return authScreen('confirm')
 case 'confirm':
  if(d.code!=='135790')return accessError('Check the demo code and try again.')
  const added=Hub.register(candidate.name,candidate.local,candidate.domain)
  if(!added)return authScreen('register','Use a unique mailbox name on this domain.')
  candidate.verified=true;candidate.member=added.id;added.auth=candidate
  return authScreen('ready')
 case 'verify':
  if(d.code!=='246810')return accessError('Check the demo code and try again.')
  return openUser(candidate)
 case 'ready':return openUser(candidate)
 }
}
function accessAction(key,val,m){
 switch(key){
 case 'auth':authScreen(val);break
 case 'login':case 'signOut':case 'register':candidate=activeUser;server.domain=activeUser.domain;opened.clear();authScreen(key==='register'?'register':'login');break
 case 'authTheme':dark=!dark;document.body.classList.toggle('dark',dark);panel.querySelector('.gateArt .watercolour').outerHTML=scene(dark?'flight-night':'flight-day');panel.querySelector('[data-do=authTheme]').outerHTML=btn('authTheme',ic(dark?'sun':'moon'),'tool',dark?'Day mode':'Night mode');break
 case 'enterDemo':openUser(identity(Hub.person(1)));break
 case 'fillCode':$('#accessForm').elements.code.value=val;break
 case 'securityCenter':securityPanel();break
 case 'mailTrust':mailSecurity(m);break
 case 'serverPanel':show('Server configuration',`<form id="serverForm">${serverFields()}<small>Demo settings only. No network requests.</small><div class="foot">${submit('Apply & review')}</div></form>`);break
 case 'serverStatus':show('Connection details',serverReview()+option('serverPanel','settings','Edit server')+option('securityCenter','chevron-left','Account & security'));break
 case 'secondFactor':show('Two-step verification',callout(activeUser.otp?'Verification enabled':'Verification off','Try the second step at your next demo sign-in.','kura')+option('toggleFactor','shield-check',activeUser.otp?'Disable demo 2FA':'Enable demo 2FA')+option('securityCenter','chevron-left','Account & security'));break
 case 'toggleFactor':activeUser.otp=!activeUser.otp;securityPanel();break
 case 'sessions':sessionsPanel();break
 case 'revoke':otherDevices.splice(+val,1);sessionsPanel();break
 case 'removeToken':appTokens.splice(+val,1);sessionsPanel();break
 case 'addToken':show('New app password',`<form id="tokenForm">${field('Device name','name','','text','required maxlength=50 placeholder="Tablet"')}<small>Creates a simulated app password with no server access.</small><div class="foot">${submit('Create')}</div></form>`);break
 default:return false
 }
 return true
}
