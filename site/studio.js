(()=>{
 if(typeof requestAnimationFrame==='undefined'||typeof InkPaper==='undefined')return;
 const items=[...document.querySelectorAll('[data-art]')].map(el=>({
  el,name:el.dataset.art,poster:el.querySelector('img'),canvas:el.querySelector('canvas'),
  ctx:el.querySelector('canvas').getContext('2d'),seen:false,drawn:false
 }));
 if(!items.length)return;
 const A={};
 const pref=matchMedia('(prefers-reduced-motion: reduce)');
 const groups=['illustration','characters','walkthrough','privacy'];
 const running=Object.fromEntries(groups.map(k=>[k,!pref.matches]));
 const clock=Object.fromEntries(groups.map(k=>[k,0]));
 let ready=false,scheduled=false,last=0;
 function schedule(){
  if(!scheduled&&ready&&!document.hidden){scheduled=true;requestAnimationFrame(frame)}
 }
 function frame(now){
  scheduled=false;
  if(document.hidden)return;
  if(now-last < 32){schedule();return}
  const dt=Math.min(.06,(now-last)/1000);last=now;
  let repeat=false;
  for(const k of groups)if(running[k])clock[k]+=dt;
  for(const i of items){
   if(!i.seen||!i.ctx)continue;
   if(i.group==='walkthrough'&&!i.el.classList.contains('current'))continue;
   if(i.drawn&&!running[i.group])continue;
   InkPaper.render(i.ctx,A,i.name,clock[i.group],i.canvas.width,i.canvas.height);
   if(!i.drawn){i.el.classList.add('painted');i.drawn=true}
   if(running[i.group])repeat=true;
  }
  if(repeat)schedule();
 }
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const entry of entries)items.find(i=>i.el===entry.target).seen=entry.isIntersecting;
  schedule();
 }):null;
 for(const item of items){
  item.group=item.el.closest('section').id;
  if(item.group==='how')item.group='walkthrough';
  if(observer)observer.observe(item.el);else item.seen=true;
 }
 const buttons=document.querySelectorAll('[data-toggle-art]');
 function update(){
  for(const button of buttons){
   const on=running[button.dataset.toggleArt];
   button.textContent=on?'Pause motion':'Play motion';
  }
  schedule();
 }
 for(const button of buttons)button.addEventListener('click',()=>{
   const key=button.dataset.toggleArt;
   running[key]=!running[key];update();
 });
 pref.addEventListener('change',event=>{for(const key of groups)running[key]=!event.matches;update()});
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('stepchange',schedule);
 // The hero pause button also controls the three adjacent privacy icons.
 const hero=document.querySelector('.hero');
 if(hero){
  const sync=()=>{running.privacy=!hero.classList.contains('still');schedule()};
  sync();
  new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['class']});
 }
 const sources=[...document.querySelectorAll('#art-library img')];
 Promise.all(sources.map(img=>img.decode().then(()=>A[img.dataset.source]=img))).then(()=>{
  ready=true;update();
 }).catch(()=>{buttons.forEach(button=>button.hidden=true)});
})();
