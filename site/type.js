(()=>{
 const root=document.documentElement;
 const choices=[...document.querySelectorAll('[data-choice]')];
 const menu=document.getElementById('pairings');
 const toggle=document.querySelector('.font-toggle');
 const storageKey='inkfoldmail-type-v5';
 function showMenu(show){
   menu.hidden=!show;
   toggle.setAttribute('aria-expanded',String(show));
 }
 function apply(key,save){
   const chosen=choices.find(button=>button.dataset.choice===key);
   if(!chosen)return;
   root.dataset.font=key;
   for(const option of choices)option.setAttribute('aria-pressed',String(option.dataset.choice===key));
   const summary=document.getElementById('selection');
   if(summary)summary.textContent=chosen.textContent;
   for(const image of document.querySelectorAll('[data-shape]')){
     const shape=image.dataset.shape;
     image.src=image.dataset[key];
     const anchor=document.querySelector('[data-logo="'+shape+'"]');
     anchor.href=image.src;
     anchor.download='inkfoldmail-'+key+'-'+shape+'.svg';
   }
   if(save){
     try{localStorage.setItem(storageKey,key)}catch{}
   }
 }
 for(const option of choices)option.addEventListener('click',()=>{
   apply(option.dataset.choice,true);
   if(menu.contains(option)){showMenu(false);toggle.focus({preventScroll:true})}
 });
 toggle.addEventListener('click',()=>showMenu(menu.hidden));
 document.addEventListener('click',event=>{
   if(!toggle.parentNode.contains(event.target))showMenu(false);
 });
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&!menu.hidden){showMenu(false);toggle.focus({preventScroll:true})}
 });
 window.addEventListener('storage',event=>{if(event.key===storageKey)apply(event.newValue,false)});
 let initial='phitradesign';
 try{initial=localStorage.getItem(storageKey)||initial}catch{}
 const linkFont=new URLSearchParams(window.location?.search||'').get('font');
 apply(choices.some(button=>button.dataset.choice===linkFont)?linkFont:initial,false);
})();
