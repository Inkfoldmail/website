const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
function showMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>showMenu(!nav.classList.contains('open')));
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')){
    showMenu(false);
    menu.focus();
  }
});
document.querySelector('header').addEventListener('focusout',event=>{
  if(!event.currentTarget.contains(event.relatedTarget)) showMenu(false);
});
const modal = document.querySelector('dialog');
document.querySelectorAll('[data-host]').forEach(button=>button.addEventListener('click',()=>{
  modal.showModal();
  modal.scrollTop=0;
}));
modal.querySelectorAll('.dismiss,.done').forEach(button=>button.addEventListener('click',()=>modal.close()));
modal.addEventListener('click',event=>{
  if(event.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close();
});
modal.addEventListener('change',()=>{
  const n = modal.querySelectorAll('input:checked').length;
  document.querySelector('#count').textContent=n+' of 3 ready';
});
const scenes=document.querySelectorAll('.picture [data-art]');
const buttons=document.querySelectorAll('.steps button');
const player=document.querySelector('.playback');
let current=0, timer;
function step(index,collapse=false){
  current=index;
  document.dispatchEvent(new window.Event('stepchange'));
  buttons.forEach((button,i)=>{
    button.setAttribute('aria-expanded',String(!collapse && i===index));
    document.getElementById(button.getAttribute('aria-controls')).hidden=collapse || i!==index;
    scenes[i].classList.toggle('current',i===index);
    scenes[i].setAttribute('aria-hidden',String(i!==index));
  });
}
function setPlaying(playing){
  clearInterval(timer);
  timer=null;
  if(playing){
    timer=setInterval(()=>{
      if(current===buttons.length-1)setPlaying(false);
      else step(current+1);
    },8500);
  }
  player.querySelector('use').setAttribute('href',playing?'#pause':'#play');
  player.setAttribute('aria-label',playing?'Pause the walkthrough':'Play the walkthrough');
}
buttons.forEach((button,i)=>button.addEventListener('click',()=>{setPlaying(false);step(i,button.getAttribute('aria-expanded')==='true')}));
player.addEventListener('click',()=>{
  if(!timer)step(current===buttons.length-1?0:current);
  setPlaying(!timer);
});
document.querySelector('#watch').addEventListener('click',()=>{
  step(0);
  setPlaying(true);
});
step(0);
