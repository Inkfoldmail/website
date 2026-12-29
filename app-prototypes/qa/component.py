from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import mimetypes
base=Path(__file__).resolve().parents[1]
resources={'/'+str(p.relative_to(base)):(mimetypes.guess_type(str(p))[0] or 'application/octet-stream',p.read_bytes()) for p in [*base.glob('*'),*base.glob('assets/*')] if p.is_file()}
def mount(page):
 def handle(route):
  url=urlparse(route.request.url)
  if url.hostname!='inkfold.test' or url.path not in resources:return route.abort()
  mime,body=resources[url.path]
  if url.path=="/client.js":body=body.replace(b"const asset=f=>",b"const asset=f=>window.resources?.[f]||")
  route.fulfill(status=200,content_type=mime,body=body)
 page.route('**/*',handle)
 page.add_init_script("""new MutationObserver(()=>document.querySelectorAll("video[autoplay]").forEach(v=>{v.autoplay=false;v.pause();v.preload="none";v.removeAttribute("src");v.load()})).observe(document,{childList:true,subtree:true})""")
 page.goto('https://inkfold.test/index.html?demo=1',wait_until='domcontentloaded')
 page.wait_for_selector('#app header',timeout=30000)
 page.evaluate('document.fonts.ready')
 page.evaluate("""async()=>{
   window.cleanMail=structuredClone(mail)
   window.cleanEvents=structuredClone(events)
   window.cleanAlerts=structuredClone(alerts)
   window.cleanAccounts=structuredClone(accounts)
 }""")

 page.evaluate("""async names=>{
  window.resources={}
  for(const name of names){
    const data=await fetch('/assets/'+name).then(r=>r.blob())
    resources[name]=URL.createObjectURL(data)
  }
 }""",[k.split('/')[-1] for k in resources if k.endswith(('.mp4','.webp','.svg'))])
