// Six-second loops, shared by the HTML gallery and downloadable artwork.
const YearInPaper = (P => {
 const {sin,cos,PI}=Math, turn=2*PI;
 const scenes=['spring','summer','autumn','winter'];
 const animals=['mochi','pip','maple','luna'];
 const portraits=animals.concat(scenes.map(k=>'ori-'+k));
 const colors=[['#fff1f3','#f4c5d9'],['#e9fbff','#a4d6ff'],['#fff4dc','#ffcba8'],['#616fab','#282f65']];
 function image(c,img,x,y,w,a=0,shade=0){
  c.save();c.translate(x,y);c.rotate(a);
  if(shade){c.shadowColor='#39265744';c.shadowBlur=shade;c.shadowOffsetY=shade*.6}
  const h=w*img.height/img.width;c.drawImage(img,-w/2,-h/2,w,h);c.restore();
 }
 function drift(c,A,i,t,w,h,count){
  for(let j=0;j<count;j++){
   const u=(j*.618+t/6)%1, a=turn*u+j, size=6+j*19%11;
   const x=(j*.473%1)*w+sin(a)*(i===3?15:43),y=u*(h+68)-34;
   if(i===3)P.oval(c,x,y,size*.19,size*.19,j%2?'#ffffffce':'#fffaf78b');
   else if(i===2)image(c,A.leaf,x,y,1.8*size,a*2);
   else if(!i){
    c.save();c.translate(x,y);c.rotate(a*2);
    P.oval(c,0,0,size*.68,size*(.25+.13*sin(a*3)),j%2?'#ffa7bf':'#ffd5dd');
    P.oval(c,1,-1,size*.6,1,'#fff2e6ab');c.restore();
   }
  }
 }
 function glints(c,p,w,h,n){
  for(let j=0;j<n;j++){
   const v=.5+.5*sin(j*9+p*2);
   P.star(c,(.12+j*.382)%1*w,(.18+j*.434)%1*h,4+v*8,.25+v*.75);
  }
 }
 function landscape(c,A,key,t,p){
  c.drawImage(A[key],0,0,762,508);
  if(key==='spring'){
   const x=360+64*sin(p),y=378+5*cos(3*p);
   P.glow(c,538,200,78,.29+.11*sin(p));
   P.ripple(c,x,y+36,213,.85,t);
   c.save();c.translate(x,y);c.rotate(.046*sin(3*p));
   c.save();c.globalAlpha=.2;c.translate(0,78);c.scale(1,-.5);
   image(c,A.boat,0,-19,313);c.restore();
   image(c,A.boat,0,-19,313);
   P.envelope(c,A,0,-77,194,-.074,t);
   c.beginPath();c.moveTo(-159,-51);c.lineTo(0,2);c.lineTo(159,-51);c.lineTo(150,51);c.lineTo(-150,51);c.closePath();c.clip();
   image(c,A.boat,0,-19,313);c.restore();
   drift(c,A,0,t,762,508,17);
  }else if(key==='summer'){
   const x=380+91*sin(p), y=148+13*cos(2*p);
   c.save();c.translate(x,y);c.rotate(.085*sin(p));
   c.strokeStyle='#695270';c.lineWidth=2.2;c.beginPath();
   for(const d of [-1,1]){c.moveTo(16*d,112);c.lineTo(73*d,199)}
   c.stroke();image(c,A.balloon,0,0,219,0,7);
   P.envelope(c,A,0,224,185,.028*sin(2*p),t);c.restore();
   for(let j=0;j<16;j++){
    P.glow(c,382+149*sin(j*11),472+21*sin(j),9,.6+.4*cos(j+3*p));
   }
  }else if(key==='autumn'){
   for(let j=0;j<3;j++){
    c.beginPath();c.strokeStyle='#fff8e8a3';c.lineWidth=2+j*.8;
    for(let k=0;k<74;k++)c.lineTo(651+j*14+7*sin(p*2+j+k/12),306-k);
    c.stroke()
   }
   const x=371+21*sin(p),y=305-33*(1-cos(p));
   P.oval(c,x,414,138+14*cos(p),11,'#68382139');
   c.save();c.translate(x,y);c.rotate(-.07+.085*sin(p));
   P.envelope(c,A,0,0,301,0,t);image(c,A.leaf,117,-70,84,.44,6);c.restore();
   drift(c,A,2,t,762,508,6);
   image(c,A.leaf,181,439,72,-.98,7);
  }else{
   P.glow(c,692,282,66,.35+.12*sin(p*2));P.glow(c,626,69,73,.27);
   glints(c,p,762,180,16);
   c.save();c.translate(175-79*sin(p),45+29*cos(p));c.scale(.69,.69);
   P.bird(c,A,t,true);c.restore();
   drift(c,A,3,t,762,508,77)
  }
 }
 function portrait(c,A,key,t,i){
  const p=turn*t/6,g=c.createLinearGradient(0,0,0,512);
  g.addColorStop(0,colors[i][0]);g.addColorStop(1,colors[i][1]);
  c.fillStyle=g;c.fillRect(0,0,512,512);
  if(i===1||i===3){
   if(i===1)P.glow(c,120,119,117,.93);
   else{
    c.fillStyle='#ffedb9';c.beginPath();c.arc(119,95,35,-.99,2.45);
    c.bezierCurveTo(134,131,158,101,138,66);c.fill();
   }
   glints(c,p,512,490,i===1?9:21)
  }
  drift(c,A,i,t,512,512,[10,0,5,42][i]);
  if(animals.includes(key)){
   const hop=[Math.pow(Math.max(0,sin(p*2)),3)*34,18*(1-cos(p*2)),5-5*cos(2*p),11-11*cos(p)][i];
   const x=256+[6,18,5,0][i]*sin(p);
   P.oval(c,256,443,115-hop,12,'#52345421');
   c.save();c.translate(x,440-hop);c.rotate([.046*sin(p),.07*cos(2*p),.054*sin(p),.071*sin(p)][i]);
   const w=[220,326,337,294][i],h=w*A[key].height/A[key].width;
   image(c,A[key],0,-h/2,w,0,9);
   if(i===0)image(c,A.sakura,87,-242,80,.2*sin(2*p),4);
   if(i===2)image(c,A.leaf,-144,-203+23*sin(2*p),62,.7+.33*sin(p),4);
   c.restore();
  }else{
   c.save();c.translate(256+8*sin(p),260+13*sin(2*p));c.rotate(-.09+.075*sin(p));
   c.shadowColor='#32234c45';c.shadowBlur=18;c.shadowOffsetY=14;
   P.envelope(c,A,0,0,385,0,t);c.shadowColor='transparent';
   if(i!==3)image(c,A[[ 'sakura','boat','leaf'][i]],134,-88,[96,128,100][i],.4+.2*cos(2*p),6);
   else{
    for(let j=0;j<3;j++)P.star(c,107+j*31,-85-25*(j%2),17+5*sin(j+p*2));
   }
   c.restore();
  }
 }
 function render(c,A,key,t,w,h){
  c.save();t=t%6;
  const j=portraits.indexOf(key);
  if(j<0){c.scale(w/762,h/508);landscape(c,A,key,t,turn*t/6)}
  else{c.scale(w/512,h/512);portrait(c,A,key,t+j*.39,j%4)}
  c.restore();
 }
 return {render,scenes,portraits};
})(typeof InkPaper!=='undefined'?InkPaper:require('./paper.js'));
if(typeof module!=='undefined')module.exports=YearInPaper;
