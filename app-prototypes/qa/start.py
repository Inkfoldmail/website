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
  route.fulfill(status=200,content_type=mime,body=body)
 page.route('**/*',handle)
 page.goto('https://inkfold.test/index.html',wait_until='domcontentloaded')
 page.wait_for_selector('#app header',timeout=30000)
 page.evaluate('document.fonts.ready')
 page.evaluate("""async()=>{
   window.cleanMail=structuredClone(mail)
   window.cleanEvents=structuredClone(events)
   window.cleanAlerts=structuredClone(alerts)
   window.cleanAccounts=structuredClone(accounts)
 }""")

screens={'web':(1440,920),'ios':(390,844),'android':(412,915),'macos':(1440,900),'windows':(1366,768),'linux':(1280,800)}
import shutil
def start(pw,w=1440,h=920):
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),headless=True,args=['--disable-gpu'])
 p=b.new_page(offline=True,viewport=dict(width=w,height=h))
 p.errors=[]
 p.on('pageerror',lambda e:(print('JS',e,flush=True),p.errors.append(str(e))))
 p.set_default_timeout(6000)
 mount(p)
 return b,p
if __name__=='__main__':
 with sync_playwright() as pw:
  b,p=start(pw)
  for action,name in [('','inbox'),("action('office:overview')",'admin'),("Hub.open('storage')",'storage')]:
   if action:p.evaluate(action)
   p.wait_for_timeout(400)
   p.screenshot(path='/tmp/'+name+'.jpg')
  b.close()
