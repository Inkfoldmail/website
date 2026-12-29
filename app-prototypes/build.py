from pathlib import Path
import ast,json,re,base64,mimetypes,html
base=Path(__file__).parent
ui=base
out=base/'release'
out.mkdir(exist_ok=True)
def uri(file):
 return 'data:'+mimetypes.guess_type(file.name)[0]+';base64,'+base64.b64encode(file.read_bytes()).decode()
def embed(s):
 return re.sub(r'assets/([\w.-]+)',lambda m:uri(ui/m[0]),s)
def bundle():
 page=embed((ui/'index.html').read_text()).replace('<link rel="manifest" href="manifest.webmanifest">','')
 for css in ('style','workspace'):
  page=page.replace(f'<link rel="stylesheet" href="{css}.css">','<style>'+embed((ui/(css+'.css')).read_text())+'</style>')
 art={file.name:uri(file) for file in sorting(ui/'assets') if file.suffix in ('.webp','.mp4','.svg')}
 for name in ['icons','courier','ori-search','workspace','access','client','console','bridge']:
  js=(ui/(name+'.js')).read_text()
  if name=='client':
   js=js.replace("const asset=f=>'assets/'+f","const artData="+json.dumps(art)+"""
const artCache=new Map()
function asset(f){
 const data=artData[f]
 if(!data?.startsWith('data:'))return data
 if(!artCache.has(f)){
  const [prefix,b64]=data.split(','),raw=atob(b64),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  artCache.set(f,URL.createObjectURL(new Blob([bytes],{type:prefix.slice(5,-7)})))
 }
 return artCache.get(f)
}""")
  if name=='console':
   js=js.replace('root.innerHTML=','root.innerHTML='+json.dumps('<style>'+embed((ui/'console.css').read_text())+'</style>')+'+').replace('<link rel="stylesheet" href="console.css">','')
  if name=='workspace':
   js=js.replace('async function offlineAccess(){',"async function offlineAccess(){return toast('This self-contained copy already works offline.');")
  page=page.replace(f'<script src="{name}.js"></script>','<script>'+js+'</script>')
 page=page.replace('</body>','<!--\n'+'\n'.join(p.read_text().replace('--','—') for p in (ui/'assets').glob('*.txt'))+'\n-->\n</body>')
 page=re.sub(r'[ \t]+(?=\n)','',page)
 assert '<script src=' not in page
 (out/'Inkfoldmail.html').write_text(page)
 return page
def sorting(p):return sorted(p.iterdir())
def catalog():
 # Build the screen map from the same scenarios used for layout checks.
 states={}
 for line in (base/'qa/audit.py').read_text().splitlines():
  if line.startswith(('states={','extra={','access={','states.update({')):
   states.update(ast.literal_eval(line[line.index('{'):line.rindex('}')+1]))
 states.update({'send':['tourDeparture'],'thinking':['read:0'],'ori-model':['oriBrain'],'series':['view:calendar'],'sealed':['secureCompose'],'opened':['secureCompose']})
 sections={
 'Mail':'inbox letter reply compose formatting attachments forward draft edit-draft sent archive starred unread trash scheduled snoozed spam empty no-results tools search actions snooze bulk add-label more-folders drawer photo notification alerts',
 'Ori and paper':'ori thinking compose-ai ori-find ori-results ori-recap ori-model friends paper-moments send incoming seasons summer autumn dusk night',
 'Calendar':'calendar month quiet-day new-event event meeting recurrence series invitation rsvp ai-calendar',
 'Contacts':'contacts person new-contact contact-edit favorites transfer ai-contact',
 'Identity':'login registration verify-mail ready verify recovery reset setup protocols profile demo-users security-center two-step sessions token',
 'Preferences':'settings platforms accounts studio add-account rules rule signature blocked devices install server server-status large handwriting dense',
 'Mail security':'mail-security outgoing-security security secure-compose sealed opened',
 'Installation':'overview system pairing domains new-domain dns timeout members invite pending accept quota admins grant scope addresses new-alias approval storage protections flow arrival queue buffering audit backup',
 'Member tools':'personal alias keys link locked recover-device'}
 admin={'overview':'overview','system':'system','pairing':'system setup','domains':'domains','new-domain':'domains addDomain','dns':'domains dns:1','timeout':'domains addDomain','members':'accounts','invite':'accounts invite','pending':'accounts invite','accept':'accounts invite','quota':'accounts account:2','admins':'roles','grant':'roles grant','addresses':'routes','new-alias':'routes alias','storage':'storage','protections':'security','flow':'flow','arrival':'flow incoming','queue':'queue','buffering':'queue incoming','audit':'audit','backup':'system backup','personal':'personal','alias':'personal alias','keys':'devices','link':'devices link','locked':'devices lock','recover-device':'devices recover'}
 for k,val in admin.items():
  v,*actions=val.split()
  states[k]=['office:'+v]+['@'+a for a in actions]
 states['approval']=['member:2','office:personal','@alias']
 states['scope']=['member:4','office:accounts']
 titles={'demo-users':'Switch demo user','profile':'Your workspace','compose-ai':'Summary','ori':'Ask Ori','ori-model':'Ori intelligence','ori-find':'Find with Ori','ori-recap':'Ori recap','ori-results':'Ori results','ai-calendar':'Ori · Calendar','ai-contact':'Ori · Contacts','send':'Folding & departure','incoming':'Arrival & unfolding','security':'Encryption demo','letter':'Kyoto letter','quiet-day':'Free day','rsvp':'RSVP','month':'Month view','seasons':'Spring','contact-edit':'Edit contact','transfer':'Import & export','token':'Sample app password','verify':'Two-step sign-in','ready':'Mailbox ready','verification':'Verification','setup':'Server setup','reset':'Password reset','verify-mail':'Verify mailbox','studio':'Work inbox','rule':'New rule','series':'Edit series','scope':'Domain administrator','protections':'Server security','members':'Mailbox directory','admins':'Administrators','grant':'Assign admin','dns':'DNS review','timeout':'DNS timeout','flow':'Mail flow','audit':'Activity log','arrival':'Inbound simulator','queue':'Mail queue','buffering':'Offline vault','personal':'My addresses','keys':'Devices & keys','link':'Link device','locked':'Mailbox locked','approval':'Approve alias','accept':'Accept invitation','pending':'Invitation created','recover-device':'Device recovery','pairing':'Pair hosts','new-domain':'Add domain','large':'Large text','dense':'Compact view','alias':'Request alias'}
 opts=''
 for group,keys in sections.items():
  opts+='<optgroup label="'+group+'">'
  for k in keys.split():
   assert k in states,k
   opts+='<option value="'+k+'">'+html.escape(titles.get(k,k.replace('-',' ').capitalize()))+'</option>'
  opts+='</optgroup>'
 assert not set(states)-set(' '.join(sections.values()).split()),set(states)-set(' '.join(sections.values()).split())
 return opts,states
def build():
 page=bundle()
 opts,states=catalog()
 template=(base/'review.template.html').read_text()
 value=json.dumps(page).replace('</','<\\/')
 outpage=template.replace('SCREENOPTIONS',opts).replace('PAGETOTAL',str(len(states))).replace('ALLSTEPS',json.dumps(states)).replace('OPENSTEP',(base/'review.js').read_text()).replace('INBOXHTML',value)
 (out/'Inkfoldmail-review.html').write_text(outpage)
 published=base.parent/'site'/'app-prototypes'
 if (base.parent/'site'/'brand.html').exists():
  published.mkdir(exist_ok=True)
  (published/'index.html').write_text(page)
  (published/'review.html').write_text(outpage)
 print(len(states),'screens',len(outpage),'chars')
if __name__=='__main__':build()
