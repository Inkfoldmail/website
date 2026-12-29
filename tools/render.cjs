// Run from the repository root. Requires Node, @napi-rs/canvas and ffmpeg.
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
process.chdir(process.env.INKFOLD_SITE || path.join(__dirname,'../site'));
const P=require(process.cwd()+'/paper.js'),Y=require(process.cwd()+'/season.js');
const {sin,cos,PI}=Math,read=f=>fs.readFileSync(f,'utf8');
const font=read('type.css').match(/font-family:Phitradesign;src:url\(data:font\/ttf;base64,([^)]+)/)[1];
GlobalFonts.register(Buffer.from(font,'base64'),'Phitradesign');
const A={},out='downloads/';
function png(name,w,h,paint){
 const canvas=createCanvas(w,h);
 paint(canvas.getContext('2d'),0);
 fs.writeFileSync(out+name+'.png',canvas.toBuffer('image/png'));
}
function round(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function ink(c,str,x,y,size,color,align='left',max=2000){
 c.save();c.font=size+'px Phitradesign';c.textAlign=align;
 c.fillStyle=c.strokeStyle=color;c.lineWidth=size*.012;
 c.strokeText(str,x,y,max);c.fillText(str,x,y,max);c.restore();
}
async function video(name,w,h,paint,format='mp4',fps=24){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d');
 const codecs={
  webp:['-c:v','libwebp_anim','-quality','83','-loop','0'],
  mp4:['-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart'],
  gif:['-filter_complex','split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0']
 };
 const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-video_size',w+'x'+h,'-r',String(fps),'-i','-','-an',...codecs[format],out+name+'.'+format],{stdio:['pipe','inherit','inherit']});
 const done=once(encoder,'close');
 for(let f=0;f<6*fps;f++){
  c.clearRect(0,0,w,h);c.save();paint(c,f/fps);c.restore();
  const pixels=format==='webp'?c.getImageData(0,0,w,h).data:canvas.data();
  if(!encoder.stdin.write(Buffer.from(pixels)))await once(encoder.stdin,'drain');
 }
 encoder.stdin.end();const [code]=await done;if(code)throw Error(name);console.log(name,format);
}
async function artwork(){
 for(const key of ['ori','sumi','tsuru','kura']){
  const draw=(c,t)=>P.render(c,A,key,t,c.canvas.width,c.canvas.height);
  png('characters/'+key,768,768,draw);
  await video('characters/'+key,448,448,draw,'webp',20);
 }
 for(const key of ['morning','day','dusk','night',...Y.scenes]){
  const render=Y.scenes.includes(key)?Y.render:P.render;
  const draw=(c,t)=>render(c,A,key,t,900,600);
  png('illustrations/'+key,900,600,draw);
  await video('illustrations/'+key,900,600,draw);
 }
}
async function start(){
 for(const name of ['characters','illustrations','logos','mobile','profiles','campaigns','postcards','patterns','banners'])fs.mkdirSync(out+name,{recursive:true});
 const paths={lake:'lake.webp',sky:'moonlight.webp',crane:'dawn.webp'};
 for(const key of ['sumi','kura','tsuru'])paths[key]='art/'+key+'.webp';
 for(const key of ['letter','morning','day','dusk','night'])paths[key]='motion/'+key+'.webp';
 for(const f of fs.readdirSync('season').filter(f=>f.endsWith('.webp')))paths[f.slice(0,-5)]='season/'+f;
 for(const [k,file] of Object.entries(paths))A[k]=await loadImage(file);
 for(const group of process.argv.slice(2)){
  if(group==='art')await artwork();
  if(group==='logos')await logos();
  if(group==='banners')await banners();
  if(group==='ads')await ads();
  if(group==='postcards')await postcards();
 }
}
start().catch(e=>{console.error(e);process.exitCode=1});

const wingPaths=Array.from(read('flight.css').matchAll(/clip-path:polygon\((.*?)\)/g),m=>
 m[1].split(',').map(pair=>pair.split(' ').map((s,i)=>parseFloat(s)*(i?8.87:17.74))));
function hero(c,t,dark){
 c.scale(1200/1774,1200/1774);c.drawImage(dark?A.sky:A.lake,0,0,1774,887);
 const k=t*PI/3;
 c.translate(1189+16*cos(k),435+12*cos(2*k));c.rotate(.009*cos(2*k));c.translate(-1189,-435);
 wingPaths.forEach((points,i)=>{
  c.save();
  if(i!==1){
   const [x,y]=points[0],angle=i===0?-.363:-.105;
   c.translate(x,y);c.rotate(angle);c.scale(1,cos(.07+(.5-.5*cos(2*k+(i===0?.17:0)))*(i===0?.59:.65)));c.rotate(-angle);c.translate(-x,-y);
  }
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.clip();
  c.drawImage(A.crane,0,0,1774,887);c.restore()
 });
 c.translate(909,323);c.rotate(.085*cos(2*k+.93));
 c.lineWidth=1.8;c.strokeStyle=dark?'#fff2cd':'#a99ca4';c.beginPath();c.moveTo(0,0);c.lineTo(0,164);c.stroke();
 c.translate(-102.9,139.6);c.scale(.396,.396);P.ori(c,A,t);
}
function banner(c,t,dark){
 const p=t*PI/3;
 c.drawImage(dark?A.sky:A.lake,0,-65,1200,600);
 const shade=c.createLinearGradient(0,0,700,0);
 shade.addColorStop(0,dark?'#111b3a9c':'#f9f7ff7d');shade.addColorStop(1,'#ffffff00');
 c.fillStyle=shade;c.fillRect(0,0,700,480);
 const foreground=dark?'#fffaf3':'#1e2843';
 ink(c,'inkfoldmail',79,236,96,foreground,'left',494);
 ink(c,'Private email for your household.',83,308,27,foreground,'left',500);
 for(let j=0;j<13;j++){
  const x=588+j*41%590,y=21+j*47%272;
  const v=.45+.45*cos(2*p+j);
  P.star(c,x,y,3+v*6,v);
 }
 for(let j=0;j<26;j++){
  const x=(dark?620:1060)+75*sin(j*7)+11*cos(p+j);
  P.oval(c,x,419+j*9%54,7+5*sin(2*p+j),.84,'rgba(255,255,245,'+(.29+.24*sin(2*p+j))+')');
 }
 c.save();c.translate(707-28*sin(p),32+12*cos(p));c.scale(.672,.672);P.bird(c,A,t,true);c.restore();
}
async function banners(){
 for(const mode of ['day','night']){
  const dark=mode==='night',draw=(c,t)=>banner(c,t,dark),fly=(c,t)=>hero(c,t,dark);
  png('banners/readme-'+mode,1200,480,draw);
  await video('banners/readme-'+mode,1200,480,draw,'gif',15);
  png('illustrations/flight-'+mode,1200,600,fly);
  await video('illustrations/flight-'+mode,1200,600,fly);
 }
}

const tiles={mist:'mist',light:'paper',dark:'night'};
function background(c,key,size,rounded=false){
 const grad=c.createLinearGradient(0,0,size,size);
 const colors=[...read('motion/'+tiles[key]+'.svg').matchAll(/stop-color="([^"]+)"/g)].slice(0,3);
 colors.forEach((color,i)=>grad.addColorStop([0,.55,1][i],color[1]));
 round(c,0,0,size,size,rounded?size*.233:0,grad);
}
function tile(c,key,size,t,kind){
 if(kind!=='foreground')background(c,key,size,kind==='tile');
 if(kind==='background')return;
 const ratio={foreground:.51,profile:.75,app:.79,tile:.84}[kind];
 c.shadowColor=key==='dark'?'#07081bba':'#4b3f8463';c.shadowBlur=size*.04;c.shadowOffsetY=size*.052;
 P.envelope(c,A,size/2,size*.501,size*ratio,0,t);
}
function svgfile(name,svg){fs.writeFileSync(out+name+'.svg',svg)}
async function logos(){
 const mark=read('mark.svg'),style=mark.match(/<style>[\s\S]*?<\/style>/)[0];
 for(const [key,base] of Object.entries(tiles)){
  const original=read('motion/'+base+'.svg');
  const animated=original.replace('<g class="hello">',style+'<g class="hello">');
  svgfile('logos/'+key,animated);
  for(const kind of ['horizontal','stacked']){
   const orig=read('art/phitradesign-'+kind+'.svg');
   const variant=orig.replace(/<defs>[\s\S]+?<\/g><\/g><\/g><g transform="translate\(/,animated.slice(animated.indexOf('<defs>'),-6)+'</g><g transform="translate(')
    .replace(/(scale\([^)]+\)" fill=")#1e2843/, '$1'+(key==='dark'?'#F8F5FF':'#1e2843'));
   svgfile('logos/'+key+'-'+kind,variant);
   const image=await loadImage(Buffer.from(variant.replace(style,'')));
   png('logos/'+key+'-'+kind,image.width,image.height,c=>c.drawImage(image,0,0));
  }
  png('logos/'+key,1024,1024,c=>tile(c,key,1024,0,'tile'));
  png('profiles/'+key,800,800,c=>tile(c,key,800,0,'profile'));
  for(const size of [1024,512,192,180])png('mobile/'+key+'-'+size,size,size,c=>tile(c,key,size,0,'app'));
  png('mobile/'+key+'-background',432,432,c=>tile(c,key,432,0,'background'));
  await video('logos/'+key,320,320,(c,t)=>tile(c,key,320,t,'tile'),'webp',15);
 }
 png('mobile/ori-foreground',432,432,c=>tile(c,'mist',432,0,'foreground'));
 for(const [j,key] of ['ori','sumi','tsuru','kura'].entries()){
  png('profiles/'+key,800,800,c=>{
   const g=c.createLinearGradient(0,0,0,800);
   g.addColorStop(0,'#f9f8ff');g.addColorStop(1,['#d2c5ef','#c6d7f0','#b3cafa','#e5c7e2'][j]);
   c.fillStyle=g;c.fillRect(0,0,800,800);
   const layer=createCanvas(800,800);P.render(layer.getContext('2d'),A,key,key==='kura'?4.4:0,800,800);
   c.shadowColor='#2522584a';c.shadowBlur=21;c.shadowOffsetY=16;c.drawImage(layer,52,52,696,696);
  });
 }
 for(const key of Y.portraits)png('profiles/'+key,800,800,c=>Y.render(c,A,key,0,800,800));
 const book=read('brand.html');
 const mono=book.match(/<div class="white mono"><svg[\s\S]*?<\/svg>/)[0].split('<svg')[1];
 for(const [key,color] of Object.entries({ink:'#1e2843',white:'#ffffff'})){
  svgfile('logos/'+key,'<svg xmlns="http://www.w3.org/2000/svg" width="864" height="640"'+mono.replaceAll('currentColor',color).replace('color:#1e2843','color:'+color))
 }
 const patterns=book.matchAll(/<div class="white pt anim"><svg([\s\S]*?<\/svg>)/g);
 for(const [,svg] of patterns){
  const key=svg.match(/aria-label="(\w+)/)[1].toLowerCase();
  const art='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"'+svg;
  svgfile('patterns/'+key,art);
  const image=await loadImage(Buffer.from(art.replace(/<style>[\s\S]*?<\/style>/,'')));
  png('patterns/'+key,1200,600,c=>c.drawImage(image,0,0));
 }
}
function paintPostcard(c,k,t,night){
 const j=Y.scenes.indexOf(k);
 const lines=['A little hello goes a long way.','Send a bit of sunshine.','A letter to linger over.','Home before the snow.'];
 const light=['#fff3f6','#edf9ff','#fff3df','#222f59'],dark=['#44304b','#203c5f','#463246','#222f59'];
 round(c,0,0,1080,1080,0,(night?dark:light)[j]);
 c.save();c.beginPath();c.rect(0,0,1080,720);c.clip();Y.render(c,A,k,t,1080,720);c.restore();
 const color=night||j===3?'#fffaf7':'#222c48';
 ink(c,lines[j],540,857,56,color,'center',990);
 P.envelope(c,A,396,976,79,-.07,t);ink(c,'inkfoldmail',457,993,42,color);
}
async function postcards(){
 for(const key of Y.scenes)for(const mode of ['day','night']){
  if(key==='winter'&&mode==='night')continue; // Both winter cards use midnight ink.
  const stem='postcards/'+key+'-'+mode,draw=(c,t)=>paintPostcard(c,key,t,mode==='night');
  png(stem,1080,1080,draw);await video(stem,1080,1080,draw);
 }
}
const dimensions={square:[1080,1080],story:[1080,1920],landscape:[1200,628],rectangle:[300,250],leaderboard:[728,90]};
function paintAd(c,k,t,night){
 const [w,h]=dimensions[k],H=h*1000/w;
 const story=k==='story',square=k==='square',rect=k==='rectangle',strip=k==='leaderboard';
 const color=night?'#fffafc':'#1e2843';
 c.scale(w/1000,w/1000);
 if(strip){
  const gradient=c.createLinearGradient(0,0,1000,H);
  gradient.addColorStop(0,night?'#192950':'#d6e5fb');gradient.addColorStop(1,night?'#554571':'#efd6de');
  round(c,0,0,1000,H,0,gradient);
 }else{
  const bg=night?A.night:A.lake;
  const b=Math.max(1000/bg.width,H/bg.height),bw=bg.width*b,bh=bg.height*b;
  c.drawImage(bg,(1000-bw)*(story?.68:night?.42:.79),(H-bh)*.5,bw,bh);
  if(night){
   const shade=c.createLinearGradient(0,0,story?240:850,story?H*.62:0);
   shade.addColorStop(0,'#0f183bfa');shade.addColorStop(.55,'#182653d6');shade.addColorStop(1,'#23356755');
   round(c,0,0,1000,H,0,shade);
  }
 }
 const margin=story?90:strip?24:rect?58:square?70:54;
 const size=story?108:strip?52:square||rect?90:55;
 const top=strip?(H-size)/2:margin;
 c.save();c.translate(margin,top);tile(c,'mist',size,t,'tile');c.restore();
 ink(c,'inkfoldmail',margin+size*1.22,top+.73*size,size*.66,color);
 const titles=story?['Sleep well.']:strip?['Private mail you host yourself.']:square?['Mail that only','you can open.']:rect?['Your mail lives','at your place.']:['Sealed before','it’s stored.'];
 const base=story?432:strip?74:square?292:rect?266:189;
 const fs=story?130:strip?27:square?82:rect?79:51;
 titles.forEach((l,i)=>ink(c,l,strip?342:margin,base+i*fs*1.26,fs,color,'left',strip?360:1000-2*margin));
 if(story)['No ads. No tracking. Just your','letters, sealed with your key.'].forEach((l,i)=>ink(c,l,margin,569+72*i,48,color));
 else if(square)ink(c,'Private email for your household.',70,498,34,color);
 else if(!strip&&!rect)['Every letter is sealed with your key','as soon as it arrives.'].forEach((l,i)=>ink(c,l,54,310+33*i,21,color));
 const letter=story?570:strip?103:square?430:rect?380:310;
 c.save();c.shadowColor='#141e5640';c.shadowBlur=.025*w;c.shadowOffsetY=.02*w;
 P.envelope(c,A,story?504:strip?758:square?690:rect?732:723,story?1080:strip?63:square?708:rect?588:272,letter,-.086,t);c.restore();
 const cta=story?'See how it works':strip||rect?'See how':'View on GitHub';
 const height=story?124:strip?56:square||rect?96:58;
 const width=story?558:strip?143:rect?264:square?373:225;
 const x=strip?832:margin,y=strip?(H-height)/2:H-height-margin;
 round(c,x,y,width,height,height/2,color);
 ink(c,cta,x+width/2,y+.64*height,height*.37,night?'#182344':'white','center',width*.87);
}
async function ads(){
 for(const [key,[w,h]] of Object.entries(dimensions))for(const mode of ['day','night']){
  if(key==='story'&&mode==='day')continue;
  const stem='campaigns/'+key+'-'+mode,draw=(c,t)=>paintAd(c,key,t,mode==='night');
  png(stem,w,h,draw);await video(stem,w,h,draw);
 }
}
