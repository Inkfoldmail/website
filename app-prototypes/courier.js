// Flight and envelope folds, adapted from the Inkfoldmail brand book.
const Courier=(()=>{
const {sin,cos,PI,pow,abs,min,max}=Math,turn=2*PI;
const clamp=x=>max(0,min(1,x));
const cycle=(t,d)=>turn*t/d;
function oval(c,x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,turn);c.fillStyle=color;c.fill();
}
function glow(c,x,y,r,amount){
 c.save();c.globalAlpha*=clamp(amount);
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#fffddd');g.addColorStop(.35,'#ffd89992');g.addColorStop(1,'#ffd8b000');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function star(c,x,y,r,a=1){
 c.save();c.globalAlpha*=clamp(a);c.translate(x,y);c.scale(r,r);c.fillStyle='#fffef5';
 c.beginPath();c.moveTo(0,-1);for(let j=0;j<4;j++){c.quadraticCurveTo(.056,-.05,.82,0);c.rotate(PI/2)}c.fill();c.restore();
}
function ripple(c,x,y,r,alpha,t,color='#fff'){
 c.save();c.strokeStyle=color;
 for(let n=0;n<3;n++){
  const p=(t/3+n/3)%1;
  c.globalAlpha=alpha*sin(PI*p);c.lineWidth=1.8-p;
  c.beginPath();c.ellipse(x,y,r*(.25+p*.75),r*(.025+.075*p),0,0,turn);c.stroke();
 }
 c.restore();
}
function drop(c,x){
 c.save();c.translate(x,227);c.fillStyle='#18233f';
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-3,10,-14,19,-14,28);c.arc(0,28,14,PI,0,true);
 c.bezierCurveTo(14,19,3,10,0,0);c.fill();c.lineCap='round';c.strokeStyle='#f5f5ffd9';c.lineWidth=3;
 c.beginPath();c.moveTo(-7,26);c.quadraticCurveTo(-7,23,-4,20);c.stroke();c.restore();
}
function ori(c,A,t){
 const p=cycle(t,6), phase=t/6%1;
 const blink=max(0,1-min(abs(phase-.315),abs(phase-.795))/.026);
 c.save();c.translate(260,170-6*sin(p));c.rotate(-.028*sin(p));c.translate(-260,-170);
 c.drawImage(A.letter,0,0,520,333);
 for(const x of [176,344])oval(c,x,272,19,10,'rgba(230,163,172,'+(.51-.11*cos(p))+')');
 c.save();c.translate(0,253);c.scale(1,1-.93*blink);c.translate(0,-253);drop(c,208);drop(c,312);c.restore();
 c.strokeStyle='#1b2643';c.lineWidth=6.5;c.lineCap='round';c.beginPath();c.moveTo(243,269);c.quadraticCurveTo(260,285,277,269);c.stroke();c.restore();
}
function envelope(c,A,x,y,w,angle,t){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w/520,w/520);
 c.translate(-260,-170);ori(c,A,t);c.restore();
}
function smooth(u){
 u=clamp(u);return u*u*(3-2*u);
}
function bird(c,A,t,carrying){
 const p=cycle(t,3),flap=(1-cos(p))*.5;
 c.save();
 // Each wing rotates around the crease that joins the body. Project its
 // out-of-plane tilt orthographically, leaving the fold itself fixed.
 function fold(points,u,v,angle,tilt){
  c.save();
  if(tilt){c.translate(u,v);c.rotate(angle);c.scale(1,cos(tilt));c.rotate(-angle);c.translate(-u,-v)}
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.clip();c.drawImage(A.tsuru,0,0,663,627);c.restore();
 }
 fold([[251,371],[220,84],[442,34],[442,244],[401,270],[351,361],[265,404]],256,368,-.37,.89*flap);
 fold([[0,338],[124,245],[229,323],[253,371],[328,328],[385,392],[414,434],[660,480],[626,550],[225,550],[113,341],[0,398]],0,0,0,0);
 fold([[248,472],[267,382],[333,328],[414,257],[658,97],[660,365],[410,438],[332,422]],249,472,-.215,1.04*flap);
 c.restore();
}

const lerp=(a,b,u)=>a+(b-a)*u
// Project the two turning paper panels about fixed horizontal creases.
function foldNote(c,stock,p,caption,lines){
 c.save()
 c.fillStyle=stock||'#fffdf9'
 c.fillRect(-155,-99,310,198)
 c.save();c.beginPath();c.rect(-155,-99,310,198);c.clip()
 c.fillStyle='#302c50';c.font='26px Hand, sans-serif'
 c.fillText(caption,-130,-49,260)
 c.font='20px Hand, sans-serif'
 for(let j=0;j<3;j++){
   c.fillStyle='#cdd4e1';c.fillRect(-131,j*34-3,262,1)
   c.fillStyle='#453e66';c.fillText(lines[j]||'',-130,j*34-9,258)
 }
 c.restore()
 for(const side of [1,-1]){
   const a=PI*smooth((p-(side===1?0:.24))/.67),v=cos(a),z=sin(a)
   if(z>0){c.fillStyle=`rgba(75,55,83,${.14*z})`;c.fillRect(-155,side*99,310,-side*23*z)}
   c.save();c.translate(0,side*99);c.scale(1,side*v)
   const edge=side===1?112:134, inset=side===1?0:137*smooth(p*2)
   c.beginPath();c.moveTo(-155,0);c.lineTo(155,0);c.lineTo(155-inset,edge);c.lineTo(-155+inset,edge);c.closePath()
   c.fillStyle=stock||'#fffdf9';c.fill()
   c.fillStyle=`rgba(115,91,110,${.04+.24*z})`;c.fill()
   c.strokeStyle='#cec5cd';c.lineWidth=1;c.stroke()
   if(side===-1&&v>.1){
     c.fillStyle='#b4a7c7';c.fillRect(-72,40,144,1.4)
     c.save();c.scale(1,-1);c.textAlign='center';c.fillStyle='#615288';c.font='25px Hand, sans-serif';c.fillText('inkfoldmail',0,-60);c.restore()
   }
   c.restore()
 }
 c.restore()
}
function draw(c,A,t,arriving,copy){
 const ease=(start,end)=>smooth((t-start)/(end-start))
 const inbound=ease(arriving?0:1.3,arriving?1.95:2.64)
 const outbound=ease(arriving?2.18:2.82,arriving?3.58:4.76)
 const folded=arriving?1-ease(3.04,4.27):ease(.35,1.64)
 const small=arriving?1-ease(2.38,3.16):ease(1.65,2.62)
 const center=arriving?397:345
 const bx=lerp(1100,center,1-(1-inbound)**1.34)-(center+520)*outbound
 const by=lerp(139,282,inbound)-175*outbound-28*sin(PI*inbound)+11*sin(4*PI*inbound)-18*sin(PI*3*outbound)
 const lean=.055*sin(t*5)-.08*(1-inbound)+.08*outbound
 const carrying=arriving?t<=2.18:t>=2.82
 const swing=(arriving?.23*sin(PI*inbound)*cos(PI*inbound*2):-.29*sin(PI*outbound))+.04*sin(t*8)
 const pend=carrying?swing:0
 let x=carrying?bx+136*sin(pend):lerp(480,center,small)
 let y=carrying?by+136*cos(pend):lerp(307,418,small)
 const w=lerp(310,167,small)
 c.save()
 c.fillStyle='#eff2fd';c.fillRect(0,0,960,600)
 c.drawImage(A.sky,-120,0,1200,600)
 for(let i=0;i<22;i++){
   const u=(i*.558+t*.08)%1
   star(c,(i*131+18*sin(i+t))%960,504-u*430,2+4*sin(i*331)**2,sin(u*PI)*(.5+.45*cos(i+t*2)))
 }
 const surface=clamp(1-abs(y-418)/134)
 if(surface>0){
   oval(c,x,493,103,6,`rgba(70,68,118,${.15*surface})`)
   ripple(c,x,493,162,surface,t)
 }
 if(carrying||arriving&&t<2.43||!arriving&&t>2.49){
   const length=carrying?1:arriving?1-ease(2.18,2.43):ease(2.49,2.82)
   c.save();c.strokeStyle='#91786d';c.lineWidth=2
   c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+4,by+length*49,lerp(bx,x,length),lerp(by,y-49,length));c.stroke();c.restore()
 }
 c.save()
 c.translate(bx,by);c.rotate(lean);c.scale(.79,.79);c.translate(-36,-335)
 bird(c,A,t*1.82,false);c.restore()
 c.save();c.translate(x,y);c.rotate(-pend-.045*cos(t*2)*(1-small));c.scale(w/310,w/310)
 c.shadowBlur=21;c.shadowColor='rgba(45,32,78,.21)';c.shadowOffsetY=10
 const face=smooth((folded-.8)/.2)
 if(face<1){
   c.save();c.globalAlpha=1-face
   foldNote(c,A.stock,folded,copy.title,copy.lines)
   c.restore()
 }
 if(face>0){c.globalAlpha=face;envelope(c,A,0,0,310,0,t)}
 c.restore()
 if(t>1.33&&t<2.1&&!arriving||arriving&&t>2.05&&t<2.82){
   const u=arriving?(t-2.05)/.77:(t-1.33)/.77
   for(let i=0;i<7;i++)star(c,x+(122+66*u)*cos(i*.89),y+(83+42*u)*sin(i*.89),10*sin(PI*u),sin(PI*u))
 }
 c.restore()
}
const cache={}
function image(url){
 if(!cache[url])cache[url]=new Promise((resolve,reject)=>{
   const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url
 })
 return cache[url]
}
async function run(canvas,arriving,copy,done){
 try{
 const skyName=dark?'moonlight.webp':'lake.webp'
 const [sky,letter,tsuru]=await Promise.all([skyName,'letter.webp','tsuru.webp'].map(k=>image(asset(k))))
 if(!canvas.isConnected)return
 const c=canvas.getContext('2d')
 const stock=c.createLinearGradient(-130,-180,160,170)
 stock.addColorStop(0,'#fffdfa');stock.addColorStop(.57,'#fff9ee');stock.addColorStop(1,'#e9e1da')
 const art={sky,letter,tsuru,stock}
 // Use one animation clock. A queued frame can predate image decoding.
 let start
 function frame(now){
   if(!canvas.isConnected)return
   start??=now
   const t=Math.max(0,(now-start)/1000)
   draw(c,art,t,arriving,copy)
   if(t<4.85)requestAnimationFrame(frame);else done()
 }
 requestAnimationFrame(frame)
 }catch{if(canvas.isConnected)done()}
}
return {run,draw}

})();
