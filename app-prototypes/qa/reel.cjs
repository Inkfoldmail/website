const fs=require('fs'), {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
const C=new Function(fs.readFileSync('courier.js','utf8')+';return Courier')()
GlobalFonts.registerFromPath(process.cwd()+'/assets/hand.ttf','Hand')
;(async()=>{
let sheet=createCanvas(1056,1320),ctx=sheet.getContext('2d')
const im=k=>loadImage('assets/'+k+'.webp')
let A={sky:await im('lake'),letter:await im('letter'),tsuru:await im('tsuru')}

const can=createCanvas(960,600),c=can.getContext('2d')
const stock=c.createLinearGradient(-130,-180,160,170)
stock.addColorStop(0,'#fffdfa');stock.addColorStop(.57,'#fff9ee');stock.addColorStop(1,'#e9e1da'); A.stock=stock
for(let i=0;i<300;i++){
 if(i===150)A.sky=await im('moonlight')
 const incoming=i>=150
 C.draw(c,A,(i%150)/30,incoming,incoming?{title:'From Hana',lines:['Re: A weekend in Kyoto','Friday sounds perfect, Jamie!','I’ll bring the travel guide.']}:{title:'For Hana',lines:['A weekend in Kyoto','Friday works for me! Shall we','meet at the little tea shop?']})
 if(!process.stdout.write(can.data()))await new Promise(resolve=>process.stdout.once('drain',resolve))
}
})()
