<!doctype html>
<html lang="en">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Inkfoldmail Admin · Screen review</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#eef0f8;color:#202943;font:15px/1.45 system-ui,sans-serif}header{display:flex;align-items:center;gap:13px;padding:17px 3%;background:#fff;border-bottom:1px solid #dce1f1}header img{width:42px}b{font-size:19px;letter-spacing:-.75px}header span{color:#62708e}header small{margin-left:auto}main{max-width:1790px;margin:auto;padding:19px 3%}
nav,section,.bar,footer{display:flex;align-items:center;gap:6px;flex-wrap:wrap}section{margin:20px 0;gap:12px}.bar{margin-left:auto;background:#e1e5f2;padding:4px;border-radius:11px}button,a,select{font:inherit;font-weight:500;cursor:pointer;color:#485676;background:none;border:0;border-radius:8px;padding:8px 14px;text-decoration:none}button:hover,a:hover{background:#ffffff96}nav button[aria-pressed=true]{background:#5851cd;color:#fff}.bar button[aria-pressed=true],select{background:white;color:#222a43;box-shadow:0 1px 5px #18296112}
select{min-width:230px;max-width:100%;padding:11px}article{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}article.single{grid-template-columns:minmax(0,1fr)}figure{margin:0;min-width:0}figcaption{display:flex;justify-content:space-between;color:#505e78;align-items:center;font-size:14px;margin:0 0 6px}figcaption a{color:#5149c7;padding:4px 5px}.shot{cursor:zoom-in;width:100%;display:block;border-radius:12px;box-shadow:0 4px 18px #29326314;outline:1px solid #1227500d}
.phone figure{width:min(100%,412px);justify-self:center}article.phone{max-width:864px;margin:auto}
footer{margin:20px 0;color:#62708e;font-size:14px;justify-content:space-between}dialog{overflow:auto;border:0;max-width:98vw;max-height:98dvh;padding:0;background:transparent}dialog img{display:block;cursor:zoom-out}dialog::backdrop{background:#111934ed}dialog button{position:fixed;right:16px;top:16px;border-radius:100px;background:#222844;color:#fff;box-shadow:0 3px 12px #0002}dialog button:hover{color:#101831;background:white}
@media(max-width:830px){.bar{margin-left:0}article{grid-template-columns:minmax(0,1fr)}nav{gap:3px}button{padding:8px 10px}header small{display:none}section{margin:12px 0}header{padding-block:11px}main{padding-top:12px}}
</style>
<header><img src="../../assets/mark.svg" alt=""><b>Inkfoldmail Admin</b><span>Screen review</span><small>__COUNT__ Chromium captures</small></header>
<main>
<nav aria-label="Platform"></nav>
<section>
<select aria-label="Screen"></select>
<button id="prev" aria-label="Previous screen">←</button><button id="next" aria-label="Next screen">→</button>
<div class="bar" aria-label="Theme"><button>Compare</button><button>Light</button><button>Dark</button></div></section>
<article></article>
<footer><span id="info"></span><span>Open any screenshot to see it at full size.</span></footer>
</main>
<dialog><button>Close ×</button><img alt=""></dialog>
<script>
const names=__NAMES__, files=__FILES__, sizes=__SIZES__;
const $=s=>document.querySelector(s),drop=$('select'),grid=$('article'),zoom=$('dialog')
let os='desktop', mode='Compare'
for (const [id,[title]] of Object.entries(sizes)){
 const b=document.createElement('button');b.textContent=title;b.dataset.id=id;b.onclick=()=>switchApp(id);$('nav').append(b)
}
function switchApp(id){
 const last=drop.value;os=id;
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===os))
 drop.replaceChildren()
 for(const [key,name] of Object.entries(names))if(files[os+'-light-'+key])drop.add(new Option(name,key,false,key===last))
 paint()
}
function paint(){
 const key=drop.value, [plat,w,h]=sizes[os]
 grid.replaceChildren();grid.className=(mode==='Compare'?'':'single ')+(w<550?'phone':'')
 for (const th of mode==='Compare'?['Light','Dark']:[mode]){
   const id=os+'-'+th.toLowerCase()+'-'+key,src=files[id],fig=document.createElement('figure')
   fig.innerHTML='<figcaption><span></span><a>Download ↓</a></figcaption><img class="shot" tabindex="0" role="button">'
   const a=fig.querySelector('a'),pic=fig.querySelector('img');a.download=id+'.jpg';a.href=src
   fig.querySelector('span').textContent=th+' · '+w+' px wide';pic.alt=[plat,names[key],th].join(' · ');pic.src=src
   pic.onclick=()=>{const full=zoom.querySelector('img');full.src=src;full.alt=pic.alt;zoom.showModal();zoom.scrollTo(0,0)}
   pic.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pic.click()}}
   grid.append(fig)
 }
 document.querySelectorAll('.bar button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===mode))
 $('#info').textContent=plat+' · Screen '+(drop.selectedIndex+1)+' of '+drop.options.length+' · Offline prototype'
}
zoom.onclick=()=>zoom.close()
for(const el of document.querySelectorAll('.bar button'))el.onclick=()=>{mode=el.textContent;paint()}
drop.onchange=paint
function step(n){drop.selectedIndex=(drop.selectedIndex+n+drop.length)%drop.length;paint()}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
switchApp('desktop')
</script></html>
