// Resolve before first paint. A preview URL changes only this tab.
(() => {
 const key='inkfoldmail-theme', root=document.documentElement;
 const preferred=window.matchMedia?.('(prefers-color-scheme: dark)');
 const valid=x=>x==='night'||x==='day';
 let choice=new URLSearchParams(window.location?.search||'').get('theme');
 if(!valid(choice))try{choice=localStorage.getItem(key)}catch{}
 function apply(){
  const dark=valid(choice)?choice==='night':!!preferred?.matches;
  root.dataset.theme=dark?'night':'day';
  const btn=document.querySelector('[data-theme-switch]');
  if(btn){
   btn.setAttribute('aria-pressed',String(dark));
   btn.title=dark?'Switch to day mode':'Switch to night mode';
  }
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=dark?'#111831':'#e7edfa';
 }
 apply();
 document.addEventListener('DOMContentLoaded',apply);
 document.addEventListener('click',event=>{
  if(!event.target.closest?.('[data-theme-switch]'))return;
  choice=root.dataset.theme==='night'?'day':'night';apply();
  try{localStorage.setItem(key,choice)}catch{}
 });
 window.addEventListener('storage',e=>{if(e.key===key){choice=e.newValue;apply()}});
 preferred?.addEventListener('change',apply);
})();
