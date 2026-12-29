"""Build the offline admin console and screenshot viewer into a supplied folder."""
from pathlib import Path
import base64, json, mimetypes, re, sys
from zipfile import ZipFile, ZIP_DEFLATED

base=Path(__file__).resolve().parents[1]
assets=base.parent/'assets'
out=Path(sys.argv[1]).resolve()
out.mkdir(parents=True,exist_ok=True)
used=set()
def uri(path):
    used.add(path)
    return 'data:'+mimetypes.guess_type(str(path))[0]+';base64,'+base64.b64encode(path.read_bytes()).decode()

def embed(text):
    return re.sub(r'\.\./assets/([\w.-]+)',lambda m:uri(assets/m[1]),text)

names=['mark.svg','ori.svg','kura.webp']+[f'p{i}.webp' for i in range(12)]
images=json.dumps({name:uri(assets/name) for name in names})
js=(base/'admin.js').read_text().replace("const art = name => '../assets/'+name",
    'const media = '+images+'\nconst art = name => media[name]')
html=embed((base/'index.html').read_text())
html=html.replace('<link rel="stylesheet" href="admin.css">','<style>'+embed((base/'admin.css').read_text())+'</style>')
for name,source in [('../icons.js',(base.parent/'icons.js').read_text()),('mail.js',(base/'mail.js').read_text()),('roles.js',(base/'roles.js').read_text()),('admin.js',js)]:
    html=html.replace(f'<script src="{name}"></script>','<script>'+source+'</script>')
for license_file in ['inter-OFL.txt','lucide-LICENSE.txt']:
    used.add(assets/license_file)
    html+='\n<!--\n'+(assets/license_file).read_text()+'\n-->'
(out/'Inkfoldmail-admin.html').write_text(html)
# Generate the separate review file from the same projection as the UI.
# Do not ship other tenants' sample mail or address books with this persona.
from browser import sync_playwright, chromium, open_demo
with sync_playwright() as pw:
    browser=chromium(pw)
    page=open_demo(browser)
    assert page.evaluate("enterDomain(7,false)")
    sample=page.evaluate("data")
    browser.close()
assert [d['id'] for d in sample['domains']]==[2]
assert all(row['domain']==2 for key in ['users','aliases','records','queue','quarantine','delivery'] for row in sample[key])
restricted=html.replace('const demoAdminId=0','const demoAdminId=7')
def replace_section(source,start,end,replacement):
    i=source.index(start)
    return source[:i]+replacement+source[source.index(end,i):]
restricted=replace_section(restricted,'function mailSamples(){','function setScope(id){','')
fixture=json.dumps(sample,ensure_ascii=True).replace('<',r'\u003c')
restricted=replace_section(restricted,'function defaults(){','let data=defaults()','function defaults(){return '+fixture+'}\n')
(out/'Inkfoldmail-domain-admin.html').write_text(restricted)
gallery=base/'screenshots'
review=(gallery/'index.html').read_text().replace('../../assets/mark.svg',uri(assets/'mark.svg'))
with ZipFile(out/'Inkfoldmail-admin.zip','w',ZIP_DEFLATED) as archive:
    for file in sorted(used|{base.parent/'icons.js'}|set(base.rglob('*'))):
        if file.is_file() and '__pycache__' not in file.parts:
            archive.write(file,file.relative_to(base.parent.parent))
review=re.sub(r'"([\w-]+\.jpg)"',lambda m:json.dumps(uri(gallery/m[1])),review)
(out/'Inkfoldmail-admin-review.html').write_text(review)
