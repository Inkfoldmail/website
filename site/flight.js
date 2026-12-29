for(const control of document.querySelectorAll('.motion')){
 const panel=control.parentElement;
 const preference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 function motion(run){
   panel.classList.toggle('still',!run);
   panel.classList.toggle('motion-on',run);
   control.title=run?'Pause animation':'Play animation';
   control.setAttribute('aria-label',control.title);
 }
 motion(!preference?.matches);
 preference?.addEventListener('change',event=>motion(!event.matches));
 control.addEventListener('click',()=>motion(panel.classList.contains('still')));
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>panel.classList.toggle('rest',!entry.isIntersecting)).observe(panel);
 }
}
