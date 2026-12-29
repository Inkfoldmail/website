// The public gallery uses stills until the visitor chooses to play the film.
(() => {
 const section=document.querySelector('#product')
 if(!section)return
 const controls=[...section.querySelectorAll('[data-screen]')]
 const frame=section.querySelector('.product-frame')
 const previews=[...frame.querySelectorAll('img')]
 const film=frame.querySelector('video')
 const caption=section.querySelector('.product-cap p')
 const open=section.querySelector('[data-open-screen]')
 const night=()=>document.documentElement.dataset.theme==='night'
 function applyTheme(){
  for(const link of document.querySelectorAll('[data-app-url]')){
   const url=new URL(link.dataset.appUrl,location.href)
   if(night())url.searchParams.set('theme','dark')
   link.href=url.href
  }
  for(const img of previews)img.src=night()?img.dataset.night:img.dataset.day
 }
 function select(btn){
  const key=btn.dataset.screen
  for(const control of controls)control.setAttribute('aria-pressed',String(control===btn))
  frame.dataset.kind=key
  for(const img of previews)img.hidden=img.dataset.preview!==key
  film.hidden=key!=='send'
  if(film.hidden)film.pause()
  caption.textContent=btn.dataset.description
  open.dataset.appUrl=btn.dataset.route
  applyTheme()
 }
 controls.forEach(btn=>btn.addEventListener('click',()=>select(btn)))
 new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 select(controls[0])
})()
