// Both the animation preview and the brand book use these drawing functions.
const InkPaper=(()=>{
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
function arrival(c,A,t){
 // Ori approaches from the left, settles onto the tray, then slips inside.
 const s=(t+1.32)%6;
 const path=v=>{
  const u=clamp(v/3.5),into=smooth((v-3.5)/1.02),away=smooth((v-5.03)/.87);
  const eased=1-(1-u)**1.64;
  const x=-146+572*eased+48*into+21*away;
  const y=281-133*sin(PI*eased)+21*eased+12*sin(3*PI*eased)-22*into-4*away;
  return [x,y,248-35*eased-17*into-69*away,
   -.24*cos(PI*eased)+.18*sin(2*PI*eased)-.24*smooth((u-.68)/.32)];
 };
 const [x,y,w,a]=path(s);
 const reached=smooth((s-2.7)/1.3);
 const opacity=1-smooth((s-5.19)/.69);
 const distance=clamp((y-183)/112);
 c.save();c.globalAlpha=opacity;
 for(let j=1;j<26;j++){
  const [px,py]=path(s-.037*j);
  oval(c,px,py,1.9,1.9,'rgba(255,255,255,'+(.87-j/31)*(1-reached)+')');
 }
 if(x>302){
  c.save();c.globalAlpha*=clamp((x-302)/90);
  for(let i=0;i<7;i++)oval(c,x,364-28*reached-22*(1-opacity),w*(.38+i*.02),4+i*1.3,'rgba(20,21,70,'+(.026+.026*distance)+')');
  c.restore();
 }
 envelope(c,A,x,y,w,a,t);
 c.restore();
 for(let j=0;j<3;j++){
  const pulse=clamp((s-3.55-j*.18)/.89);
  star(c,369-j*22,234+j*23-pulse*22,11*sin(PI*pulse),sin(PI*pulse));
 }
}
function bird(c,A,t,carrying){
 const p=cycle(t,3),flap=(1-cos(p))*.5;
 c.save();c.translate(330+10*cos(p/2),315+18*cos(p));c.rotate(.03*sin(p));c.translate(-330,-315);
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
 if(carrying){
  c.translate(46,332);c.rotate(.14*sin(p-.9));c.lineWidth=2;c.strokeStyle='#a9928b';
  c.beginPath();c.moveTo(0,0);c.lineTo(0,109);c.stroke();envelope(c,A,0,144,177,.035*cos(p),t);
 }
 c.restore();
}
function delivery(c,A,u,point,w){
 const [x,y]=point(u);
 c.save();c.globalAlpha=clamp(min(u*8,(1-u)*8));
 for(let j=1;j<26;j++){
  const [a,b]=point(max(0,u-j*.009));
  oval(c,a,b,1.5,1.5,'rgba(255,255,255,'+(.86-j/31)+')')
 }
 envelope(c,A,x,y,w*(1-.35*u),.22*sin(turn*u+.6),6*u);c.restore();
}
// Privacy illustrations use the same six-second clock and paper stock as Ori.
function foldedStar(c,x,y,r,phase){
 const k=.76+.24*cos(phase);
 c.save();c.translate(x,y);c.rotate(.18*sin(phase));c.scale(k*r,k*r);
 const hues=['#fff3bd','#e3a04a','#ffd380','#ffedb5','#f2bb64','#fff7d3','#f7cf80','#ffdf8f'];
 function edge(i){
  const a=PI*i/4, radius=i%2?.32:1;
  c.lineTo(sin(a)*radius,-cos(a)*radius);
 }
 for(let j=0;j<8;j++){
  c.beginPath();c.moveTo(0,0);edge(j);edge(j+1);c.closePath();
  c.fillStyle=hues[j];c.strokeStyle=hues[j];c.lineWidth=.012;c.fill();c.stroke();
 }
 c.restore();
}
function privacyIcon(c,A,name,t){
 const p=cycle(t,6);
 if(name==='padlock'){
  const phase=t%6;
  const lift=smooth((phase-1)/.65)*(1-smooth((phase-1.74)/.23));
  const click=sin(PI*clamp((phase-1.89)/.27));
  c.translate(313,310+8*sin(p)+15*click);
  c.rotate(.026*sin(p*2));
  c.scale(1.22,1.22);
  // The shackle moves down behind the two paper shoulders.
  c.drawImage(A.padlock,0,0,344,161,-172,-191-29*lift,344,161);
  if(lift>0)c.drawImage(A.padlock,0,154,344,6,-172,-37-29*lift,344,7+29*lift);
  c.drawImage(A.padlock,0,161,344,235,-172,-30,344,235);
  const gleam=pow(max(0,cos(p-2.37)),12);
  star(c,117,-4,35*gleam,gleam);
  star(c,82,22,15*gleam,gleam);
 }else if(name==='cottage'){
  const u=clamp(((t+.65)%6)/2.8);
  if(u>0&&u<1){
   c.save();c.globalAlpha=smooth(u*5);
   envelope(c,A,11+295*u,201-167*sin(PI*u)+72*u,151-34*u,-.39+.69*u,t);
   c.restore();
  }
  c.drawImage(A.kura,39,4,590,627);
  const light=smooth((t-1.41)/.6)*(1-smooth((t-3.3)/1.45));
  glow(c,310,253,127,.22+.78*light);
  oval(c,310,253,29,29,'rgba(255,222,133,'+(.65*light)+')');
  for(let j=0;j<2;j++)foldedStar(c,459+62*j,132+65*j,(38-13*j)*light,2*p+j);
 }else{
  c.save();c.translate(294,315+16*sin(p));c.rotate(-.08+.106*sin(p));
  c.drawImage(A.crescent,-226,-232,452,465);c.restore();
  foldedStar(c,426,186+10*cos(p),86,2*p);
  foldedStar(c,529,271+10*sin(p),44,2*p+2.7);
  foldedStar(c,373,301+7*cos(p),28,3*p+1.8);
 }
}
function character(c,A,name,t){
 const p=cycle(t,3);
 if(name==='ori'){
  c.save();c.translate(20,119);c.scale(1.125,1.125);ori(c,A,t);c.restore();
 }else if(name==='sumi'){
  const h=pow(abs(sin(p/2)),1.55);
  oval(c,308,554,90-32*h,10-4*h,'rgba(69,80,135,'+(.2-.13*h)+')');
  ripple(c,308,554,176,.63,t,'#778ac2');
  c.save();c.translate(309,322-51*h);c.rotate(.045*sin(p));c.drawImage(A.sumi,-292,-292,584,584);
  star(c,-46,-115,21,pow(max(0,sin(p-.6)),5));c.restore();
 }else if(name==='tsuru'){
  c.save();c.translate(1,28);c.scale(.945,.945);bird(c,A,t,false);c.restore();
 }else{
  const a=(t/6+.05)%1;
  delivery(c,A,a,u=>[12+287*u,167-132*sin(PI*u)+16*u],141);
  c.drawImage(A.kura,27,24,570,606);
  glow(c,287,264,96,.2+.75*pow(cos(a*PI),8));
  for(let i=0;i<3;i++)star(c,404+i*41,97+i*36,11+4*i,pow(max(0,sin(p-i*.55)),4));
 }
}
function lake(c,A,name,t){
 c.drawImage(A[name],0,0,766,510);
 const p=cycle(t,6);
 if(name==='morning'){
  c.save();c.translate(181-54*sin(p),3+6*cos(p));c.scale(.81,.81);bird(c,A,t,true);c.restore();
 }else if(name==='day'){
  arrival(c,A,t);
  return;
 }else if(name==='dusk'){
  for(const d of [0,.5]){
   const u=(t/6+d+.11)%1;
   delivery(c,A,u,v=>[-38+602*v,83+185*v-57*sin(PI*v)+18*sin(3*PI*v)],128);
  }
  glow(c,538,256,69,.24+.74*pow(cos(p+.22*PI),8));glow(c,570,318,72,.48+.26*cos(2*p));
 }else{
  for(let i=0;i<33;i++)star(c,13+((i*103)%735),10+((i*71)%148),i%4===0?6:2.6,.5+.5*sin(p*(1+i%3)+i*56));
  const x=240+34*sin(p),a=.105*sin(2*p)-.035,y=359+4*cos(2*p);
  c.save();c.globalAlpha=.17;c.translate(0,821);c.scale(1,-1);envelope(c,A,x,y,209,a,t);c.restore();
  ripple(c,x,414,162,.72,t);envelope(c,A,x,y,209,a,t);
 }
 const sun={morning:[647,458],night:[583,345],dusk:[570,404]}[name];
 for(let j=0;j<23;j++){
  const d=sin(j*5.26+2*p),x=sun[0]+d*48+23*cos(5*j),y=sun[1]+(j*13%111);
  oval(c,x,y,4+9*abs(d),.82,'rgba(255,253,235,'+(.34+.3*sin(j+3*p))+')');
 }
}
function render(c,A,name,t,w,h){
 const scene=['night','morning','day','dusk'].includes(name);
 c.save();c.clearRect(0,0,w,h);c.scale(w/(scene?766:627),h/(scene?510:627));
 if(scene)lake(c,A,name,t);
 else if(['padlock','cottage','crescent'].includes(name))privacyIcon(c,A,name,t);
 else character(c,A,name,t);
 c.restore();
}
return {ori,render,star,glow,ripple,oval,bird,envelope};
})();
if(typeof module!=='undefined')module.exports=InkPaper;
