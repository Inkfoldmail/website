"""Package a kit page as a portable HTML with the media files included."""
import argparse
import base64
import html
from pathlib import Path
import re

SITE = Path(__file__).resolve().parent.parent / 'site'
TYPES = {'png':'image/png', 'svg':'image/svg+xml', 'webp':'image/webp',
         'jpg':'image/jpeg', 'gif':'image/gif', 'woff2':'font/woff2', 'mp4':'video/mp4'}

def data_url(filename):
    payload = base64.b64encode((SITE / filename).read_bytes()).decode('ascii')
    return 'data:' + TYPES[filename.split('.')[-1]] + ';base64,' + payload

def package(name, output):
    page = (SITE / (name+'.html')).read_text()
    page = re.sub(r'<link rel="stylesheet" href="([\w.-]+)">',
                  lambda m:'<style>'+(SITE/m[1]).read_text()+'</style>',page)
    page = re.sub(r'<script src="([\w.-]+)"></script>',
                  lambda m:'<script>'+(SITE/m[1]).read_text()+'</script>',page)
    page = re.sub(r'url\(([\w/-]+\.(?:webp|woff2))\)',
                  lambda m:'url('+data_url(m[1])+')',page)
    # Keep demo and sibling page links useful outside the published directory.
    page = re.sub(r' (href|data-route|data-app-url)="(?=(?:app-prototypes/|(?:brand|marketing|index)\.html))',
                  r' \1="https://inkfoldmail.github.io/website/',page)
    # Only match local asset paths, preserving section and GitHub links.
    media = re.compile(r' (href|src|srcset|poster|data-[a-z]+)="([\w/-]+\.(?:svg|webp|png|jpg|mp4|gif))"')
    credits = '\n'.join(f.read_text() for f in sorted((SITE/'fonts').glob('*.txt')))
    page = page.replace('</body>','<template id="font-licenses">'+html.escape(credits)+'</template>\n</body>')
    with output.open('w') as dest:
        last = 0
        for match in media.finditer(page):
            dest.write(page[last:match.start()])
            dest.write(' '+match[1]+'="'+data_url(match[2])+'"')
            last = match.end()
        dest.write(page[last:])

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('page',choices=['brand','marketing','index'])
    parser.add_argument('output',type=Path)
    args = parser.parse_args()
    package(args.page,args.output)
