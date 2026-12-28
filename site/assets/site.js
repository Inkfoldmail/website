(function(){
document.querySelectorAll('[data-replay]').forEach(function(b){b.addEventListener('click',function(){var st=document.querySelector(b.getAttribute('data-replay'));if(!st)return;var s=st.querySelector('svg'),c=s.cloneNode(true);s.parentNode.replaceChild(c,s);});});
document.querySelectorAll('.stage').forEach(function(st){function go(){var s=st.querySelector('svg'),c=s.cloneNode(true);s.parentNode.replaceChild(c,s);}st.addEventListener('click',go);st.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});});
document.querySelectorAll('[data-hex]').forEach(function(b){b.addEventListener('click',function(){var c=b.querySelector('code'),h=b.getAttribute('data-hex');function done(){c.textContent='Copied';setTimeout(function(){c.textContent=h;},1200);}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(h).then(done,done);}else{done();}});});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('off',!e.isIntersecting);});},{rootMargin:'160px'});document.querySelectorAll('.anim').forEach(function(el){io.observe(el);});}
})();(function(){var n=document.querySelector('.nav'),m=document.querySelector('.menu');
if(m){m.addEventListener('click',function(){var o=n.classList.toggle('open');m.setAttribute('aria-expanded',o?'true':'false');});}
function st(){n.classList.toggle('stuck',window.scrollY>8);}st();window.addEventListener('scroll',st,{passive:true});})();