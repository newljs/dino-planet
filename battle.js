const DinoBattle=(()=>{
  const {sin,cos,PI,abs,max,min}=Math
  const clamp=x=>min(1,max(0,x))
  const ramp=(x,a,b)=>clamp((x-a)/(b-a))
  const ease=(x,a,b)=>{const v=ramp(x,a,b);return v*v*(3-2*v)}
  const pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d))
  const bell=(x,a,b)=>sin(PI*ramp(x,a,b))
  const intro=2.15, interval=1.95, contact=.91
  const labels={dash:'飞身突进',leap:'腾空飞扑',stomp:'震地重踏',ram:'蓄力冲锋',tail:'旋风摆尾',slash:'疾风挥击'}
  function sceneFor(match){
    const models=match.pair.map(d=>DinoRig.models[d.id])
    const visits=[0,0]
    const turns=match.turns.map((t,n)=>{
      const i=t.attacker, model=models[i], special=model.special
      const choice=visits[i]++%3
      const guard=t.effect==='成功格挡',boost=t.effect==='超强一击'
      const kind=boost||!choice?special:choice===1?(model.quad?'ram':model.type==='bird'?'leap':'dash'):
        model.type==='long'?'tail':model.quad?'stomp':model.type==='rex'?'slash':'leap'
      return {...t,start:intro+n*interval,guard,boost,kind,label:kind===special?match.pair[i].move:labels[kind]}
    })
    const end=intro+turns.length*interval
    return {models,match,turns,end,contact,victor:match.pair.indexOf(match.winner),duration:end+1.94}
  }
  function state(scene,time,reduced=false){
    const {models,turns,end,victor}=scene
    const round=Math.floor((time-intro)/interval)
    const turn=turns[round]
    const t=turn?time-turn.start:0
    const dt=t-contact
    const a=turn?.attacker,kind=turn?.kind
    const h=turn?.guard?.4:turn?.boost?1.28:1
    const dist=kind==='wave'||kind==='roar'||kind==='stomp'
    const contactGap=models.reduce((sum,m,i)=>sum+m.size*(i===a&&kind==='tail'?217:m.reach),0)
    const travel=dist?55:max(91,606-contactGap+27)
    const poses=models.map((m,i)=>{
      const dir=i?-1:1
      const p={time,x:600-dir*303,y:0,dir,run:0,phase:0,crouch:0,lift:0,tilt:0,swing:0,open:.1+.055*sin(time*5+i),hit:0,blink:(time+i*.84)%3.5<.09,attack:0,spin:0,brace:0}
      if(time<intro){
        p.run=1-ease(time,.53,.81)
        p.x-=dir*291*(1-ease(time,-.24,.8))
        p.phase=(p.x-600)*dir*PI/(2*(m.quad?27:33)*m.size)
        p.crouch=.52*bell(time,.6,.95)
        p.lift=bell(time,.76+i*.41,1.53+i*.43)
        p.tilt=-.12*p.lift
        p.open+=.88*p.lift
      }else if(time>=end){
        const u=time-end
        if(i===victor){
          p.lift=bell(u,0,.89)
          p.y=-33*bell(u,.11,.71)-19*bell(u,.78,1.18)
          p.tilt=-.16*p.lift
          p.open+=.84*p.lift
          p.swing=p.lift
        }else{
          p.crouch=1
          p.tilt=.13
          p.blink=true
        }
      }else if(i===a){
        const wind=bell(t,0,.46),strike=pulse(t,.39,.86,.98,1.42)
        const forward=pulse(t,.36,.9,1.09,1.82)
        p.kind=kind
        p.skill=turn.boost||kind===m.special
        p.contact=dt
        p.charge=clamp((t-.32)/.59)
        p.x+=dir*(-42*wind+travel*forward)
        p.run=dist?0:bell(t,.3,.92)+bell(t,1.14,1.87)
        p.phase=travel*forward*PI/(2*(m.quad?27:33)*m.size)
        p.crouch=.88*wind+.3*bell(t,1.05,1.37)
        p.open+=.77*strike
        p.attack=strike
        p.tilt=-.11*wind+.08*strike
        p.swing=strike
        if(kind==='leap'){
          const u=ramp(t,.32,1.14),air=4*u*(1-u)
          p.y=-(m.type==='bird'?119:98)*air
          p.landing=t-1.14
          p.crouch+=.64*bell(t,1.14,1.36)
          p.tilt=-.16*air+.41*bell(t,.65,1.22)
          p.run*=.38
        }else if(kind==='tail'){
          p.spin=pulse(t,.33,.74,1.09,1.53)
          p.y=-25*bell(t,.32,.8)-18*bell(t,1.1,1.57)
          p.tilt=.18*p.spin
        }else if(kind==='stomp'){
          p.lift=bell(t,.24,.92)
          p.tilt=-.31*p.lift
          p.y=-47*p.lift
          p.crouch+=.82*bell(t,.84,1.18)
          p.landing=t-.92
        }else if(kind==='roar'||kind==='wave'){
          p.open=pulse(t,.22,.5,.97,1.45)
          p.lift=.81*wind
          p.tilt=-.12*wind+.035*sin(48*t)*p.open
        }else if(kind==='ram'||kind==='dash'){
          p.crouch+=.47*strike
          p.tilt+=m.type==='long'?.21*strike:.04*strike
          p.open*=.44
        }else if(kind==='slash'){
          p.swing=1.63*bell(t,.34,1.13)-.32*bell(t,.87,1.4)
          p.tilt=-.19*wind+.18*strike
        }
      }else{
        p.brace=pulse(t,.48,.84,1,1.32)
        p.crouch=(turn.guard?1:.34)*p.brace
        p.guard=turn.guard && p.brace>.01
        p.hit=pulse(dt,0,.084,.13,.55)*h
        p.x-=dir*(54*p.hit+7*sin(dt*58)*p.hit)
        p.y=-23*p.hit
        p.tilt=-.19*p.hit
        p.blink=dt>=0&&dt<.26
        p.open+=p.hit*.46
        p.swing=-.55*p.hit
        if(round===turns.length-1){
          const fall=ease(dt,.25,.7)
          p.crouch+=fall
          p.tilt+=fall*.13
          if(fall>.2)p.blink=true
        }
      }
      if(reduced){
        p.x=600-dir*303;p.y=p.spin=p.run=0;p.tilt*=.3;p.crouch*=.3
      }
      if(m.type==='long'){
        p.tilt=max(-.08,p.tilt)
        p.y*=.44
        p.lift*=.56
      }else if(m.size>1) p.y*=.74
      return p
    })
    const count=max(0,min(turns.length,round+(dt>=0?1:0)))
    const hp=turns[count-1]?.hp||[100,100]
    return {poses,turn,round,t,dt,hp,dist,travel}
  }
  function draw(canvas,background,scene,time,reduced=false,frame=state(scene,time,reduced)){
    const c=canvas.getContext('2d')
    const {poses,turn,round,t,dt,hp,dist,live,after=0,projectiles=[]}=frame
    const {models,end,match}=scene
    const a=turn?.attacker,dir=a?-1:1
    const victor=live?frame.victor:scene.victor
    const victory=live?(victor>=0 && victor!==null && after>0):time>=end
    const celebration=live?after:time-end
    const scale=live?.85:1
    const eyeY=models.map((m,i)=>poses[i].y-scale*m.size*(m.type==='long'?265:m.quad?140:195))
    for (const [i,p] of poses.entries()) {
      p.look=reduced?0:max(-1,min(1,(eyeY[1-i]-eyeY[i])/150))*(1-p.attack)
    }
    if (live && victory) {
      const settle=ease(after,.08,.46)
      poses.forEach((p,i)=>{
        p.run*=1-settle
        p.brace*=1-settle
        p.guard=false
        p.y*=1-settle
        if (i===victor) {
          const cheer=bell(after,.22,1.03)
          p.lift=cheer
          p.y-=reduced?0:36*bell(after,.3,.78)
          p.tilt-=.15*cheer
          p.open+=.84*cheer
          p.swing+=cheer
        } else {
          p.crouch+=settle
          p.tilt+=.18*settle
          p.blink=true
          if (!reduced) p.x-=p.dir*min(68,p.dir>0?p.x-115:1085-p.x)*ease(after,0,.4)
        }
      })
    }
    const strength=turn?.guard?.25:turn?.boost?1:turn?.kind==='slash'?.72:.48
    const kick=reduced||dt<0?0:strength*10*(1-ease(dt,0,.24))
    const zoom=reduced?1:live?1+kick*.003+.065*ease(after,.09,.69):
      1+.082*pulse(t,.22,.85,1.04,1.82)+.095*ease(time,end,end+.53)
    const pan=(zoom-1)*(live?(victory?poses[victor].x:(poses[0].x+poses[1].x)*.5)-600:
      350*(victory?(victor?1:-1):dist?0:dir))
    c.setTransform(canvas.width/1200,0,0,canvas.height/600,0,0)
    c.clearRect(0,0,1200,600)
    c.save()
    c.translate(600+kick*sin(dt*94)*dir-pan,310+kick*.62*cos(dt*118))
    c.scale(zoom,zoom)
    c.translate(-600,-310)
    c.lineCap=c.lineJoin='round'
    if(background.naturalWidth)c.drawImage(background,-14,-7,1228,614)
    else {c.fillStyle='#bdeadc';c.fillRect(0,0,1200,600)}
    function ellipse(x,y,w,h,fill,angle=0){
      c.fillStyle=fill
      c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);c.fill()
    }
    function line(x,y,dx,dy,col,w){
      c.strokeStyle=col;c.lineWidth=w
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
    }
    function star(x,y,r,col,angle=0,n=4){
      c.beginPath();c.fillStyle=col
      for(let k=0;k<2*n;k++){
        const theta=angle+PI*k/n,rad=r*(k%2?.41:1)
        c.lineTo(x+rad*cos(theta),y+rad*sin(theta))
      }
      c.fill()
    }
    function arc(x,y,w,h,color,l,start=0,stop=PI*2,rot=0){
      c.beginPath();c.ellipse(x,y,w,h,rot,start,stop);c.lineWidth=l;c.strokeStyle=color;c.stroke()
    }
    function glow(x,y,r,color,opacity){
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,color)
      g.addColorStop(1,color+'00')
      c.save()
      c.globalAlpha*=clamp(opacity)
      c.globalCompositeOperation='lighter'
      ellipse(x,y,r,r,g)
      c.restore()
    }
    // A tapered streak with a rounded, bright leading edge.
    function streak(x,y,dx,dy,width,color){
      const len=Math.hypot(dx,dy)||1,nx=-dy*width/len,ny=dx*width/len
      c.fillStyle=color
      c.beginPath()
      c.moveTo(x+dx,y+dy)
      c.lineTo(x+nx,y+ny)
      c.quadraticCurveTo(x-dx*width/len,y-dy*width/len,x-nx,y-ny)
      c.fill()
    }
    const vignette=c.createRadialGradient(600,300,286,600,300,700)
    vignette.addColorStop(0,'#143c4200')
    vignette.addColorStop(1,'#12323a59')
    c.fillStyle=vignette
    c.fillRect(-14,-7,1228,614)
    if(!reduced){
      for(let k=0;k<26;k++){
        const x=609+185*sin(k*850+time*.16),y=335+sin(k*7.56)*41
        const glow=max(0,sin(k*3.8+time*3))
        if(glow>.75)star(x,y,glow*5,'#fffde3ca')
        else ellipse(x,y,7,1,'#fffbea80')
      }
      for(let k=0;k<10;k++){
        const s=(time*45+k*487)%1310-60
        ellipse(s,(k*153+sin(time+k)*18+time*25)%450,6,2,'#fff094c9',time*3+k)
      }
    }
    c.translate(0,16)
    function dust(x,dir,u,sz=1){
      if(u<=0||u>=1||reduced)return
      c.save();c.globalAlpha=.81*(1-u)
      for(let i=0;i<9;i++){
        const r=(12+sin(17*i)*7)*sz*max(.05,sin(PI*u))
        const dx=dir*(u*(120+i*12)+25*sin(i*189))*sz
        const y=460-sin(u*PI*.69)*(23+18*cos(14*i))*sz
        ellipse(x-dx,y,r*1.35,r,i%3?'#fff0b8':'#e7aa61')
        ellipse(x-dx,y-r*.53,r*.95,r*.48,'#fffbdf')
      }
      c.restore()
    }
    // Effects are sampled from the same clock as the joints. Pausing and seeking are deterministic.
    function groundWave(x,dir,u,reach){
      if(u<=0||u>=1)return
      c.save()
      c.translate(x,456)
      c.scale(dir,1)
      const range=reach*ease(u,0,.78)
      c.globalAlpha=1-ease(u,.56,1)
      arc(range*.5,0,range*.54+4,12+18*u,'#fff0ad',5)
      for(let i=0;i<10;i++){
        const age=u-i*.058
        if(age<0||age>.4)continue
        const f=age/.4,px=reach*(i+.5)/10
        const h=sin(f*PI)*(36+35*cos(i*7)**2)
        streak(px,-h,14,h,6,'#ffe273')
        ellipse(px,-h-6,6,9,'#97512a',i+f*5)
        ellipse(px-2,-h-10,4,5,'#ffb956',i+f*5)
        ellipse(px+13,-h*.47,4,6,'#b46c36',f*8)
      }
      c.restore()
    }
    function shield(p,m){
      const size=m.size*scale
      const x=p.x+p.dir*size*(m.reach-28),y=460+p.y-(m.quad?108:132)*size
      const intensity=turn?.guard && dt>=0 && dt<.3?1-dt/.3:0
      c.save()
      c.translate(x,y)
      c.scale(p.dir*size,size)
      c.globalAlpha=p.brace
      const glass=c.createLinearGradient(-56,0,53,0)
      glass.addColorStop(0,'#277afa15')
      glass.addColorStop(.66,'#5ce8ff6b')
      glass.addColorStop(1,'#c2ffffcc')
      ellipse(0,0,52,122,glass)
      c.save()
      c.clip()
      for(let row=-3;row<=3;row++)for(let col=-1;col<=1;col++){
        c.beginPath()
        for(let n=0;n<6;n++){
          const angle=n*PI/3
          c.lineTo(col*29+19*cos(angle),row*40+(col?20:0)+23*sin(angle))
        }
        c.closePath()
        c.strokeStyle='#d6ffff8c';c.lineWidth=2;c.stroke()
      }
      c.restore()
      arc(0,0,52,122,'#48cfff',8)
      arc(0,0,52,122,'#e9ffff',4,-2.4,1.82)
      if(!reduced){
        arc(0,0,46,116,'white',4,time*4,time*4+1.1)
        glow(24,0,100,'#75eaff',.22+intensity*.75)
      }
      c.restore()
    }
    function chargeEffect(p,m,other){
      const {kind,charge:u,contact}=p
      const size=m.size*scale
      const sx=p.x+p.dir*size*130,sy=460+p.y-(m.quad?128:174)*size
      const reach=max(70,min(live?446:655,(other.x-sx)*p.dir-65))
      const water=kind==='wave',color=water?'#23ceff':'#ffb52b'
      if(p.skill && u>0 && u<1){
        c.save()
        c.globalAlpha=sin(u*PI)
        const x=p.x,y=p.y+460-104*size
        glow(x,y,213,color,.69)
        arc(x,454,146*size,24,color,4)
        for(let n=0;n<13;n++){
          const angle=n*2.4+u*1.6,r=(1-u)*(115+n%5*21)+55
          star(x+cos(angle)*r,y+sin(angle)*r*.71,4+n%5,'#fff6a9',angle)
        }
        c.restore()
      }
      if(kind==='stomp'){
        groundWave(p.x+p.dir*45,p.dir,(contact+.03)/.56,reach+105)
        return
      }
      if((kind==='roar'||water) && u>0){
        const travel=live?.29:.5
        if(water && contact>-travel && contact<.2){
          const progress=clamp(1+contact/travel)
          const length=reach*progress
          c.save()
          c.translate(sx,sy);c.scale(p.dir,1)
          c.globalAlpha=1-ease(contact,0,.2)
          const stream=c.createLinearGradient(0,0,length+1,0)
          stream.addColorStop(0,'#1bbfff08')
          stream.addColorStop(.75,'#158efa9e')
          stream.addColorStop(1,'#73fff899')
          const h=(335-sy)*progress
          c.fillStyle=stream
          c.beginPath()
          c.moveTo(0,0)
          c.quadraticCurveTo(length*.65,h*.45-12,length,h-51*progress)
          c.lineTo(length,h+51*progress)
          c.quadraticCurveTo(length*.65,h*.45+12,0,0)
          c.fill()
          for(let k=0;k<14;k++){
            const f=(progress*1.8+.37*k)%1
            const y=h*f+sin(k*2.4+time*13)*(13+52*f)
            streak(f*length,y,-12-k,y*.13,1+k%3,'#ddffff')
          }
          c.restore()
        }
        for(let n=0;n<4;n++){
          const v=1+(contact-n*travel*.165)/travel
          if(v<=0||v>=1)continue
          c.save()
          const x=sx+p.dir*reach*v,y=sy+(335-sy)*v
          c.translate(x,y);c.scale(p.dir,1)
          c.globalAlpha=Math.sqrt(sin(PI*v))
          const r=30+89*v
          glow(0,0,r*1.23,color,.47)
          arc(0,0,r*.42,r,water?'#0799ea':'#ff7a18',14,-2.17,2.17)
          arc(0,0,r*.42,r,water?'#9cffff':'#ffed5c',9,-2.17,2.17)
          arc(3,0,r*.42,r,'#fffef5',4,-1.65,1.65)
          for(let k=0;k<7;k++){
            const dy=sin(37*k+n*5)*r,off=cos(k*21+n)*r*.42
            if(water)ellipse(off,dy,7,4,'#a2fbff',-.34)
            else streak(off,dy,-26-k*2,dy*-.11,2,'#fff9a6')
          }
          c.restore()
        }
      }else if(contact>-.26 && contact<.13){
        c.save()
        c.globalAlpha=bell(contact,-.26,.13)
        for(let j=0;j<9;j++){
          const off=sin(j*38+contact*7)*35
          streak(p.x-p.dir*(120+off),p.y+295+j*16,-p.dir*(96+off*2),4,2+j%3,'#fff6bddd')
        }
        c.restore()
      }
    }
    function sweep(p,m){
      const tail=p.kind==='tail',dash=p.kind==='dash'||p.kind==='ram'
      const u=ramp(p.contact,-.115,.214)
      if(u<=0||u>=1||['roar','wave','stomp','surge'].includes(p.kind))return
      c.save()
      c.translate(p.x,p.y+460-(m.quad?101:141)*m.size*scale+(p.crouch||0)*10)
      c.scale(p.dir,1)
      c.globalAlpha=sin(u*PI)**.65
      const x=m.reach*m.size*scale
      if(p.kind==='slide'){
        // 贴地滑铲：低处拉出的横向尘浪
        c.translate(0,46)
        for(let j=0;j<4;j++){
          const yy=-j*7,len=58+j*18
          streak(20+j*10,yy,-len,4+j*2,6-j,'#ffd66e')
          streak(16+j*10,yy-4,-len*.8,1,2,'#fffbe0')
        }
        for(let j=0;j<5;j++){
          const px=22+j*16
          ellipse(px,6+sin(j*3+u*6)*3,10*(1-u*.4),5*(1-.3*u),j%2?'#ecc088':'#fff1c4')
        }
      }else if(p.kind==='rising'){
        // 上挑：向上划起的弧光与升腾火花
        for(let j=0;j<3;j++){
          const rr=112-j*17
          arc(0,16,rr,rr,j===1?'#fffef5':'#ffd15a',9*(1-.35*u),-PI*.98+u*.8,-PI*.36+u*.8)
        }
        for(let j=0;j<4;j++){
          const a=-PI*.88+j*.28
          const px=cos(a)*70,py=sin(a)*70+14
          streak(px,py,cos(a)*26,sin(a)*54,4,j%2?'#fff6c4':'#ffc126')
        }
      }else if(p.kind==='roll'){
        const radius=118
        for(let j=0;j<3;j++){
          const start=u*4.8+j*1.05
          arc(0,0,radius-j*16,radius-j*16,j===1?'#fffef5':'#ffc126',9*(1-.35*u),start,start+1.2)
        }
        for(let j=0;j<5;j++){
          const a=u*4.8+j*1.25
          star(cos(a)*radius*.82,sin(a)*radius*.82,7*(1-.4*u),'#fff8c8',a,4)
        }
      }else if(dash){
        const boost=p.name==='dashAttack'?1.4:1
        for(let i=-2;i<=2;i++){
          const y=i*23
          streak(x+43-Math.abs(y)*.5,y,-70+Math.abs(y)*.4,y*.43,5*boost,'#ffda54')
          streak(x+39-Math.abs(y)*.5,y,-62+Math.abs(y)*.4,y*.43,2*boost,'#fffde3')
        }
      }else{
        // Taper both ends of each swipe as it passes the contact point.
        const radius=tail?214:p.kind==='low'?112:p.kind==='fly'?152:139
        c.translate(tail?22:x-90,tail?5:-12)
        c.scale(1,tail?.31:.88)
        for(let j=0;j<(tail||p.kind==='low'?2:3);j++){
          const r=radius-j*19,head=-1.08+3.92*u-j*.17
          for(let k=0;k<12;k++){
            const angle=head-k*.17
            const w=sin((k+.5)*PI/12)*(tail?20:p.kind==='low'?7:10)
            arc(0,0,r,r,j===1?'#fffef5':'#ffc126',w,angle-.19,angle)
            if(j===0)arc(0,0,r+1,r+1,'#fff9ca',w*.42,angle-.19,angle)
          }
        }
      }
      c.restore()
    }
    function impact(hit){
      const {attacker,guard,boost,loss,dt}=hit
      if(dt<0||dt>=.67)return
      const target=poses[1-attacker],m=models[1-attacker]
      const u=dt/.67,dir=attacker?-1:1
      const wave=hit.name==='shockwave'||hit.projectile
      const crouched=!!hit.crouch
      const x=(hit.x??target.x)-dir*m.size*scale*(guard?m.reach-28:127)
      const y=460+(hit.y??0)-(crouched?(m.quad?66:92):(m.quad?108:143))*m.size*scale
      const tint=guard?'#55e5ff':boost?'#ff7036':'#ffbb21'
      const radius=(guard?70:boost?109:77)*(hit.name==='megaWave'?1.35:1)
      if(!reduced && u<.81){
        if(wave){
          // 冲击波命中：贴地能量涟漪 + 冲起的浪柱与飞沫（取攻击者的强调色）
          const owner=models[attacker],wc=guard?'#55e5ff':(owner.ah||'#63e7ff')
          c.save()
          c.translate(x,460+(hit.y??0))
          c.globalAlpha=1-ease(u,.24,.88)
          const ring=ease(u,0,.66)
          glow(0,-6,radius*1.9,wc,.5)
          for(let r=0;r<3;r++){
            const k=ring-r*.14
            if(k<=0)continue
            arc(0,3,radius*(.45+k*2.1),radius*(.13+k*.52),r?wc:'#fffef0',12*(1-.55*u)*(1-r*.22),0,PI*2)
          }
          const dome=radius*(.95+ease(u,0,.32)*.35)*(1-ease(u,.22,.7))
          if(dome>1){
            ellipse(0,-dome*.28,dome*.5,dome*.72,wc+'aa')
            ellipse(0,-dome*.44,dome*.22,dome*.58,'#fffdf0dd')
            arc(0,0,dome*.55,dome*.34,'#fffef0',5,-PI*1.05,-PI*.15)
          }
          for(let j=0;j<11;j++){
            const a=-PI*(.08+.84*j/10)
            const r=radius*(.5+ease(u,0,.84)*(1.35+.35*sin(j*3.3)))
            const px=cos(a)*r,py=sin(a)*r*.78
            if(j%3===0)star(px,py,10*(1-u),'#fff8c8',u*7+j,4)
            else if(j%2)ellipse(px,py,7*(1-u),4.5*(1-u),wc)
            else streak(px,py,-cos(a)*radius*(1-u)*.5,-sin(a)*radius*(1-u)*.4,3,'#fffef0')
          }
          c.restore()
        } else if(crouched){
          // 蹲下被命中：贴地圆环 + 向两侧扬起的尘土 + 低段火花
          const cc=guard?'#55e5ff':'#ffd35e'
          c.save()
          c.translate(x,460+(hit.y??0))
          c.globalAlpha=1-ease(u,.22,.84)
          const spread=ease(u,0,.62)
          glow(0,-10,radius*1.6,cc,.38)
          arc(0,2,radius*(.5+spread*1.85),radius*(.15+spread*.46),cc,10*(1-.55*u),0,PI*2)
          arc(0,1,radius*(.35+spread*1.25),radius*(.1+spread*.3),'#fffef0',5*(1-.5*u),PI,PI*2)
          if(u<.45){
            const r=radius*(.5+ease(u,0,.16)*.4)*(1-ease(u,.16,.45))
            star(0,-radius*.22,r,cc,dir*u*1.5,8)
            star(0,-radius*.22,r*.7,'#fff9d7',-dir*u,7)
          }
          for(let j=0;j<10;j++){
            const side=j%2?1:-1,age=u-j*.018
            if(age<=0)continue
            const k=clamp(age/.7)
            const px=side*radius*(.35+k*(1.55+.25*(j%3)))
            const py=-sin(k*PI)*(14+(j%4)*9)-4-(j%2)*6
            const s=(11-(j%3)*2)*(1-k*.7)
            ellipse(px,py,s*1.3,s,j%3?'#ecc088':'#fff1c4')
            ellipse(px-2,py-s*.45,s*.7,s*.45,'#fffdf0')
          }
          for(let j=0;j<6;j++){
            const side=j%2?1:-1
            const px=side*radius*(.35+spread*(1.1+.2*j))
            streak(px,-6,side*radius*.45*(1-u),-10*(1-u),3,j%2?'#fff3b0':cc)
          }
          c.restore()
        } else {
          c.save()
          c.translate(x,y)
          c.globalAlpha=1-ease(u,.12,.8)
          const shock=ease(u,0,.51)
          glow(0,0,radius*1.68,tint,.46)
          if(u<.4){
            const r=radius*(.51+ease(u,0,.19)*.53)*(1-ease(u,.17,.4))
            star(0,0,r,tint,dir*u*1.3,10)
            star(0,0,r*.75,'#fff9d7',-dir*u,8)
            ellipse(0,0,.27*r,.27*r,'white')
          }
          arc(0,0,shock*radius*1.35,shock*radius*1.35,'#fffde1',max(.2,7*(1-shock)))
          for(let j=0;j<15;j++){
            const angle=j*2.4+.37
            const r=radius*(.4+ease(u,0,.88)*(1.48+.44*sin(j*17)))
            const dx=cos(angle),dy=sin(angle)
            const px=dx*r,py=dy*r*.87+95*u*u
            if(j%3===0)star(px,py,12*(1-u),'#fff8c4',u*7,4)
            else{
              const length=radius*(1-u)*.62
              streak(px,py,-dx*length,-dy*length,4,j%2?tint:'white')
            }
          }
          c.restore()
        }
      }
      c.save()
      c.globalAlpha=1-ease(u,.63,1)
      const height=guard?44:boost?72:57
      const tx=max(84,min(1116,x-dir*(36+u*30)))
      const ty=max(174,y-height*.93-(reduced?0:101*ease(u,0,.91)))
      c.translate(tx,ty)
      if(!reduced){
        const pop=.76+.24*ease(u,0,.12)+.21*bell(u,0,.29)
        c.scale(pop,pop);c.rotate(-dir*.09*(1-u))
      }
      c.strokeStyle=guard?'#114771':'#632d22'
      c.lineWidth=9
      c.fillStyle=guard?'#b8ffff':boost?'#ffe64d':'#fffbea'
      c.textAlign='center';c.font='900 '+height+'px Round, sans-serif'
      const text=guard && loss===0?'格挡':'−'+loss
      c.strokeText(text,0,0);c.fillText(text,0,0)
      c.restore()
    }

    function surge(pr){
      const m=models[pr.owner],tint=pr.big?(m.ah||m.accent):m.accent
      const k=pr.big?1.55:1
      const x=pr.x,y=452
      if(reduced){ellipse(x,y-8,46*k,12*k,tint+'99');return}
      const wob=sin(pr.age*.62)
      c.save()
      c.translate(x,y)
      c.scale(pr.dir*k,k)
      if(pr.big) glow(0,-10,120,'#fff3b5',.35)
      glow(0,-8,88,tint,.4)
      c.globalAlpha=.92
      ellipse(0,8,66,12,'#fff3b477')
      arc(0,-4,46+wob*7,40+wob*5,tint,10,PI*1.06,PI*1.94)
      arc(0,-4,38+wob*7,32+wob*5,'#fffef0',5,PI*1.12,PI*1.9)
      arc(-12,-2,27,27,tint+'cc',5,PI*1.08,PI*1.92)
      for(let k=0;k<3;k++){
        streak(-26-k*14,-8-k*9,-42-k*10,2,6-k,tint+'bb')
        streak(-22-k*14,-11-k*9,-34-k*10,0,2,'#fffbe6')
      }
      for(let k=0;k<4;k++){
        const angle=pr.age*.4+k*1.57
        star(cos(angle)*32,-14+sin(angle)*22,4+2*sin(angle),'#fff7b5',angle)
      }
      c.restore()
    }
    for(const [i,p] of poses.entries()){
      const m=models[i],width=m.size*scale*169
      const shade=c.createRadialGradient(p.x,0,0,p.x,0,width)
      shade.addColorStop(0,'#4f251eb3');shade.addColorStop(.6,'#71341163');shade.addColorStop(1,'#aa450000')
      c.save();c.translate(0,460);c.scale(1,.15);c.globalAlpha=clamp(1+p.y/235)
      ellipse(p.x,0,width,width,shade)
      c.restore()
      if(p.run>.05 && p.y>=-3)dust(p.x,p.dir,(time*3.2+i*.47)%1,p.run*.72)
      if(p.landing>=0 && p.landing<.36){
        const u=p.landing/.36
        dust(p.x-24,1,u,1)
        dust(p.x+24,-1,u,1)
        if(!reduced)arc(p.x,456,128*ease(u,0,1),u*18,'#ffefb38c',5*(1-u))
      }
      if(p.kind && !reduced)chargeEffect(p,m,poses[1-i])
      if(victory && i===victor && !reduced)glow(p.x,318,273,'#ffdf72',.45*ease(celebration,0,.35))
    }
    for(const i of a===0?[1,0]:[0,1]){
      const p=poses[i],m=models[i]
      if(live){
        c.save()
        c.translate(p.x,460+p.y)
        c.scale(scale,scale)
        c.translate(-p.x,-460-p.y)
      }
      DinoRig.paint(c,match.pair[i].id,p)
      if(live)c.restore()
      if(p.guard)shield(p,m)
      if(p.kind&&!reduced)sweep(p,m)
    }
    if(live) for(const pr of projectiles) surge(pr)
    if(live){
      for(const hit of frame.impacts)impact(hit)
    }else if(turn && dt>=0){
      impact({...turn,dt})
    }
    if(turn && dt>=0 && poses[1-a].y>=-6)dust(poses[1-a].x,-dir,dt/.49,.81)
    if(victory && !reduced){
      const p=poses[1-victor]
      for(let j=0;j<3;j++){
        const angle=time*5+j*2.094
        const y=460-(models[1-victor].quad?224:248)*models[1-victor].size*scale
        star(p.x+p.dir*68+61*cos(angle),y+14*sin(angle),16*ease(celebration,0,.32),'#fff332',angle,5)
      }
      for(let k=0;k<50;k++){
        const elapsed=celebration-k*.009
        if(elapsed<0)continue
        ellipse(poses[victor].x+sin(56*k)*253,10+elapsed**1.6*302,9,4,['#ffdf45','#fa6564','#35deac','#fff2ca'][k%4],elapsed*5+k)
      }
    }
    c.restore()
    return {hp,turn,round,dt,t}
  }
  return {sceneFor,draw}
})()

