from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import shutil, mimetypes
base=Path(__file__).resolve().parents[1]
def open_demo(browser, width=1440, height=960):
    page=browser.new_page(offline=True, viewport={'width':width,'height':height})
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    def serve(route):
        url=urlparse(route.request.url)
        file=(base.parent/url.path.lstrip('/')).resolve()
        if url.hostname!='admin.test' or not file.is_relative_to(base.parent) or not file.is_file():
            return route.abort()
        route.fulfill(status=200,content_type=mimetypes.guess_type(str(file))[0] or 'application/octet-stream', body=file.read_bytes())
    page.route('**/*',serve)
    page.set_default_timeout(6500)
    page.goto('https://admin.test/admin/index.html',wait_until='domcontentloaded')
    page.evaluate('document.fonts.ready')
    page.errors=errors
    assert not errors, errors
    return page

def chromium(p):
    return p.chromium.launch(headless=True,executable_path=shutil.which('chromium'),args=['--disable-gpu'])
