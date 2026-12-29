"""Index the current screenshots using the screen picker's own catalog."""
from pathlib import Path
import html
import re
import sys

base = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(base))
import build

folder = base / "screenshots"
options, states = build.catalog()
live = "https://inkfoldmail.github.io/website/app-prototypes/review.html"
intro = f"Browse {len(states)} screens in both themes. Select a screenshot to see it at full size."
md = ["# Inkfoldmail screenshots", "", intro, "",
      f"[Interactive review]({live}) · [Additional device captures](devices) · [Previous collection](screens)", ""]
page = [f"""<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Inkfoldmail | Screen gallery</title>
<style>
:root{{color-scheme:light dark;--bg:#f4f6ff;--ink:#222945;--accent:#5147bd;--card:white;--line:#dee2f4}}
@media(prefers-color-scheme:dark){{:root{{ --bg:#11162b;--ink:#f3f4ff;--accent:#c1bbff;--card:#1d2440;--line:#323c60}}}}
body{{margin:3rem auto;padding:0 5vw;max-width:1320px;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui}}
a{{color:var(--accent);text-underline-offset:4px}}
nav,footer{{display:flex;gap:16px;flex-wrap:wrap;align-items:center}}
h1,h2,h3{{letter-spacing:-.03em;margin-bottom:8px}}h2{{margin-top:2em}}
input{{margin-top:24px;font:inherit;background:var(--card);border:1px solid var(--line);color:inherit;border-radius:14px;padding:12px 20px;width:min(420px,100%);box-sizing:border-box}}
section>div{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr));gap:20px}}
article{{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px}}
img{{width:100%;aspect-ratio:1440/920;object-fit:contain;display:block;border-radius:10px;background:var(--bg)}}
h3{{margin:10px 0}}footer{{font-size:14px}}footer a:last-child{{margin-left:auto}}
</style>
<h1>Inkfoldmail screens</h1><p>{intro}</p>
<nav><a href="../release/Inkfoldmail-review.html">Interactive review</a><a href="previous.html">Previous gallery</a></nav>
<input aria-label="Filter screens" type="search" placeholder="Find a screen or section">
<p id="count" role="status"></p>"""]
seen = set()
for group, entries in re.findall(r'<optgroup label="([^"]+)">(.*?)</optgroup>', options):
    md.extend(["## " + html.unescape(group), "", "| Screen | Light | Dark | Demo |", "|---|---|---|---|"])
    page.append(f'<section><h2>{group}</h2><div>')
    for key, name in re.findall(r'<option value="([^"]+)">([^<]*)</option>', entries):
        assert key not in seen
        seen.add(key)
        day, night = [f"current/{t}-{key}.jpg" for t in ("light","dark")]
        assert (folder/day).is_file() and (folder/night).is_file(), key
        path = '?screen=' + key + ('&platform=ios' if key in ('drawer','letter','person') else '')
        md.append(f"| {html.unescape(name)} | [Light]({day}) | [Dark]({night}) | [Try]({live}{path}) |")
        page.append(f"""<article data-search="{group} {name} {key}">
<a href="{day}" aria-label="Enlarge {name}"><picture><source media="(prefers-color-scheme:dark)" srcset="{night}">
<img loading="lazy" src="{day}" alt="{name}"></picture></a><h3>{name}</h3>
<footer><a href="{day}">Light</a><a href="{night}">Dark</a><a href="../release/Inkfoldmail-review.html{html.escape(path)}">Try screen</a></footer></article>""")
    page.append('</div></section>')
    md.append('')
assert seen == set(states)
page.append("""<script>
for(const image of document.images)image.parentElement.parentElement.onpointerdown=()=>image.parentElement.parentElement.href=image.currentSrc
const filter=document.querySelector('input')
filter.oninput=()=>{
 let total=0
 for(const section of document.querySelectorAll('section')){
  let found=0
  for(const card of section.querySelectorAll('article')){
   card.hidden=!card.dataset.search.toLowerCase().includes(filter.value.trim().toLowerCase())
   if(!card.hidden)found++
  }
  section.hidden=!found
  total+=found
 }
 document.querySelector('#count').textContent=total===1?'1 screen':total+' screens'
}
filter.oninput()
</script></html>""")
(folder/'index.html').write_text('\n'.join(page))
(folder/'README.md').write_text('\n'.join(md))
