const fs=require('node:fs')
const {chromium}=require('playwright-core')
async function render(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const p=await browser.newPage()
    await p.addScriptTag({path:'actors.js'})
    await p.addScriptTag({path:'data.js'})
    const count=await p.evaluate(async src=>{
      const bg=new Image()
      bg.src=src
      await bg.decode()
      const sprite=document.createElement('canvas'),card=document.createElement('canvas')
      sprite.width=820;sprite.height=620
      card.width=620;card.height=400
      const s=sprite.getContext('2d',{willReadFrequently:true}),c=card.getContext('2d')
      window.portrait=id=>{
        const m=DinoRig.models[id],air=m.type==='fly',sea=dinosaurs[id].group==='海生爬行动物'
        s.clearRect(0,0,820,620)
        DinoRig.paint(s,id,{time:id*.7,x:410,y:0,dir:id%3?1:-1,run:id%4*.19,phase:id*.9,crouch:0,lift:.12,tilt:Math.sin(id)*.095,swing:.42,open:.08+(id%6)*.092,hit:0,blink:false,attack:0,spin:0,brace:0})
        const pixels=s.getImageData(0,0,820,620).data
        let l=820,r=0,t=620,b=0
        for(let y=0;y<620;y++)for(let x=0;x<820;x++){
          if(pixels[(y*820+x)*4+3]>5){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
        }
        if(l>=r||l===0||r===819||t===0||b===619)throw Error('Invalid portrait '+id)
        // Light the top edges, shade the underside and add a fine, staggered scale texture.
        const layer=s.getImageData(l,t,r-l+1,b-t+1),a=layer.data,W=layer.width,H=layer.height
        const mask=new Float32Array(W*H)
        for(let j=0;j<mask.length;j++){
          const i=j*4
          mask[j]=a[i+3]/255*Math.min(1,Math.max(0,(Math.max(a[i],a[i+1],a[i+2])-75)/55))
        }
        const sample=(x,y)=>x<0||y<0||x>=W||y>=H?0:mask[y*W+x]
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){
          const j=y*W+x,i=j*4
          if(!mask[j])continue
          let light=0
          for(let k=2;k<=28;k+=2){
            const u=k>>1
            light+=(sample(x+u,y+k)+sample(x+k,y+u)-sample(x-u,y-k)-sample(x-k,y-u))/28
          }
          const row=Math.floor(y/5),v=y%5-2,u=(x+row%2*3)%6-2.5
          const scale=(u*u+v*v<6?(-u-v)*3:-6)
          const grain=scale+Math.sin(231*x+113*y)*3
          for(let h=0;h<3;h++){
            const value=a[i+h]
            a[i+h]=value+(grain+(light>0?(255-value)*.61:value*.53)*light)*mask[j]
          }
        }
        s.putImageData(layer,l,t)
        const tile=sea?7+id%2:air?6:id%6
        const z=id%5*6
        c.drawImage(bg,512*(tile%3)+6+z,340*Math.floor(tile/3)+8+z/2,500-2*z,323-z,0,0,620,400)
        const scale=Math.min(558/(r-l),330/(b-t)),w=(r-l)*scale,h=(b-t)*scale
        const bottom=air||sea?200+h/2:Math.min(363,219+h/2)
        c.save()
        if(!air&&!sea){
          c.translate(310,bottom-7);c.scale(1,.14)
          const g=c.createRadialGradient(0,0,0,0,0,205)
          g.addColorStop(0,'#30190be0');g.addColorStop(1,'#30190b00')
          c.fillStyle=g;c.fillRect(-206,-206,412,412)
        }
        c.restore()
        c.save()
        c.shadowColor='#21162d66';c.shadowBlur=9;c.shadowOffsetY=6
        c.drawImage(sprite,l-2,t-2,r-l+4,b-t+4,308-w/2,bottom-h-2,w+4,h+4)
        c.restore()
        return card.toDataURL('image/webp',.88).split(',')[1]
      }
      return dinosaurs.length
    },'data:image/webp;base64,'+fs.readFileSync('assets/biomes.webp').toString('base64'))
    for(let i=45;i<count;i++){
      const data=await p.evaluate(i=>window.portrait(i),i)
      fs.writeFileSync('assets/'+i+'.webp',Buffer.from(data,'base64'))
    }
  }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1})
