(()=>{
 if(typeof requestAnimationFrame==='undefined')return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const assets={};
 const ready=Promise.all([...document.querySelectorAll('#season-library img')].map(img=>{
  assets[img.dataset.source]=img;
  return img.decode();
 }));
 for(const group of document.querySelectorAll('.year-gallery')){
  const control=group.querySelector('.year-control');
  const render=group.id==='icons'?InkPaper.render:YearInPaper.render;
  const items=[...group.querySelectorAll('[data-season]')].map(canvas=>({
   canvas,ctx:canvas.getContext('2d'),key:canvas.dataset.season,visible:!window.IntersectionObserver
  }));
  let t=0,prev=0,playing=!reduced.matches,loaded=false,pending=false;
  function draw(item){
   render(item.ctx,assets,item.key,t,item.canvas.width,item.canvas.height);
  }
  function schedule(){
   if(loaded&&!pending&&!document.hidden&&items.some(item=>item.visible)){
    pending=true;requestAnimationFrame(tick)
   }
  }
  function tick(ms){
   pending=false;
   if(!playing||document.hidden)return;
   if(ms-prev>=40){
    t=(t+Math.min(.09,(ms-prev)/1000))%6;prev=ms;
    items.filter(item=>item.visible).forEach(draw)
   }
   schedule()
  }
  function set(on){
   playing=on;control.textContent=on?'Pause motion':'Play motion';
   if(on)schedule()
  }
  if(window.IntersectionObserver){
   const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
     const item=items.find(a=>a.canvas===e.target);
     item.visible=e.isIntersecting;
    }
    if(playing)schedule()
   },{rootMargin:'100px'});
   items.forEach(({canvas})=>observer.observe(canvas))
  }
  control.onclick=()=>set(!playing);
  reduced.addEventListener('change',e=>set(!e.matches));
  document.addEventListener('visibilitychange',()=>{if(playing)schedule()});
  for(const item of items){
   const png=item.canvas.parentElement.querySelector('[data-png]');
   if(!png)continue;
   png.onclick=()=>{
    const still=document.createElement('canvas');
    still.width=still.height=768;
    render(still.getContext('2d'),assets,item.key,t,768,768);
    const a=document.createElement('a');
    a.href=still.toDataURL('image/png');a.download='inkfoldmail-'+item.key+'.png';a.click();
   }
  }
  ready.then(()=>{
   items.forEach(draw);
   group.classList.add('gallery-ready');
   loaded=true;set(playing);control.disabled=false;
   group.querySelectorAll('[data-png]').forEach(b=>b.disabled=false)
  }).catch(()=>{control.textContent='Artwork unavailable'})
 }
})();
