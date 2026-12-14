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
        p.phase=time*21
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
        const wind=bell(t,0,.46),strike=pulse(t,.36,.84,.97,1.45)
        const forward=pulse(t,.33,.93,1.08,1.83)
        p.x+=dir*(-42*wind+travel*forward)
        p.run=dist?0:bell(t,.3,.92)+bell(t,1.14,1.87)
        p.phase=(t<1?t:2.09-t)*19
        p.crouch=.88*wind+.3*bell(t,1.05,1.37)
        p.open+=.77*strike
        p.attack=strike
        p.tilt=-.11*wind+.08*strike
        p.swing=strike
        if(kind==='leap'){
          const air=bell(t,.32,1.14)
          p.y=-(m.type==='bird'?119:98)*air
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
        p.hit=bell(dt,0,.58)*h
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
  function draw(canvas,background,scene,time,reduced=false){
    const c=canvas.getContext('2d')
    const {poses,turn,round,t,dt,hp,dist}=state(scene,time,reduced)
    const {models,end,victor,match}=scene
    const a=turn?.attacker,dir=a?-1:1,kind=turn?.kind
    const zoom=reduced?1:1+.086*pulse(t,.22,.85,1.04,1.82)+.095*ease(time,end,end+.53)
    const kick=reduced||dt<0?0:(turn?.guard?4:turn?.boost?16:9)*(1-ease(dt,0,.31))
    const pan=(zoom-1)*350*(time>=end?(victor?1:-1):dist?0:dir)
    c.setTransform(canvas.width/1200,0,0,canvas.height/600,0,0)
    c.clearRect(0,0,1200,600)
    c.save()
    c.translate(600+kick*sin(dt*104)-pan,310+kick*cos(dt*122))
    c.scale(zoom,zoom)
    c.translate(-600,-310)
    c.lineCap=c.lineJoin='round'
    if(background.naturalWidth)c.drawImage(background,-6,-3,1212,606)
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
    for(let i=0;i<2;i++){
      const p=poses[i],width=models[i].size*158
      const shade=c.createRadialGradient(p.x,0,0,p.x,0,width)
      shade.addColorStop(0,'#58281988');shade.addColorStop(.7,'#78340f4d');shade.addColorStop(1,'#aa450000')
      c.save();c.translate(0,459);c.scale(1,.165);c.globalAlpha=1+p.y/240
      ellipse(p.x,0,width,width,shade)
      c.restore()
      if(p.run>.05)dust(p.x,p.dir,(time*2.65)%1,p.run)
    }
    const bx=turn?poses[1-a].x-dir*models[1-a].size*114:600
    const by=turn?460-(models[1-a].quad?111:144)*models[1-a].size:315
    if(turn&&!reduced){
      const actor=poses[a]
      const sx=actor.x+dir*models[a].size*128, sy=460-(models[a].quad?134:177)*models[a].size
      if(dist){
        for(let j=0;j<4;j++){
          const v=(t-.43-j*.073)/.5
          if(v<=0||v>=1)continue
          const x=sx+(bx-sx)*v
          const y=kind==='stomp'?451:sy+(by-sy)*v
          const r=(.38+v)*92
          c.save();c.globalAlpha=sin(v*PI)**.5
          if(kind==='stomp'){
            arc(x,y,r*.7,r*.22,'#fff6a6',9)
            for(let f=0;f<5;f++)ellipse(x+cos(f*37)*30,y-sin(v*PI)*(61+f*7),6,10,'#994a25',f+v*7)
          }else{
            arc(x,y,r*.38,r,kind==='wave'?'#28ceff':'#ffbf34',17)
            arc(x,y,r*.38,r,'#fffeed',6)
          }
          c.restore()
        }
      }else if(t>.47&&t<1){
        c.save();c.globalAlpha=bell(t,.47,1)
        for(let i=0;i<10;i++)line(actor.x-155*dir,actor.y+301+i*14,-dir*(53+40*cos(32*i)),0,'#fff7bcbb',4+i%4)
        c.restore()
      }
      if(turn.guard&&t>.57&&dt<.41){
        c.save()
        c.globalAlpha=pulse(t,.57,.77,1,1.32)
        ellipse(bx,by,56,121,'#65ddff88')
        arc(bx,by,56,121,'#ceffff',8)
        arc(bx,by,44,104,'#42c2ff',4)
        c.restore()
      }
    }
    for(const i of a===0?[1,0]:[0,1])DinoRig.paint(c,match.pair[i].id,poses[i])
    if(turn&&!reduced){
      const p=poses[a]
      if(kind==='stomp')dust(p.x+60*dir,dir,(t-.84)/.54,1.8)
      if(kind==='leap')dust(p.x,dir,(t-1.07)/.56,1.25)
      if(dt>=0)dust(poses[1-a].x,-dir,dt/.49,.91)
      if(['leap','tail','slash'].includes(kind)&&t>.63&&dt<.26){
        c.save();c.globalAlpha=bell(t,.63,1.17)
        c.translate(p.x,p.y+307);c.scale(dir,1)
        const tail=kind==='tail'
        for(let j=0;j<3;j++){
          const stop=t*4.6-3.5
          arc(tail?96:99,tail?18:-10,(tail?177:117)-j*16,tail?55-j*11:119-j*12,j===1?'white':'#ffe45b',j===0?13:6,stop-2.3,stop,-.26)
        }
        c.restore()
      }
    }
    if(turn&&dt>=0&&dt<.78){
      const u=dt/.78
      const col=turn.guard?'#5fe3ff':turn.boost?'#ff9045':'#ffd841'
      if(!reduced){
        c.save()
        c.globalAlpha=1-ease(u,.09,.55)
        const r=(turn.boost?146:103)*(.36+.82*ease(u,0,.25))
        star(bx,by,r,col,time*2,12)
        star(bx,by,r*.72,'#fffbe2',time*3,9)
        arc(bx,by,r*1.05,r*1.05,'#fff8c4',6)
        c.restore()
        for(let i=0;i<19;i++){
          const angle=i*5.14,radius=32+ease(u,0,1)*(109+66*cos(57*i))
          star(bx+cos(angle)*radius,by+sin(angle)*radius+84*u*u,17*(1-u),i%2?'white':col,u*6,5)
        }
      }
      c.save()
      c.globalAlpha=1-ease(u,.68,1)
      c.lineWidth=10;c.strokeStyle='#623320'
      c.fillStyle=turn.boost?'#ffde4c':turn.guard?'#9bfaff':'#fff9dc'
      c.textAlign='center';c.font='900 '+(turn.boost?84:68)+'px Round, sans-serif'
      const y=max(159,by-47-112*ease(u,0,.85))
      c.strokeText('−'+turn.loss,bx,y);c.fillText('−'+turn.loss,bx,y)
      c.restore()
    }
    if(time>=end){
      const p=poses[1-victor]
      for(let j=0;j<3;j++){
        const a=time*5+j*2.094
        star(p.x+p.dir*68+61*cos(a),460-(models[1-victor].quad?224:248)*models[1-victor].size+14*sin(a),17,'#fff332',a,5)
      }
      if(!reduced)for(let k=0;k<64;k++){
        const elapsed=time-end-k*.009
        if(elapsed<0)continue
        ellipse(poses[victor].x+sin(56*k)*253,10+elapsed**1.6*302,9,4,['#ffdf45','#fa6564','#35deac','#fff2ca'][k%4],elapsed*5+k)
      }
    }
    c.restore()
    return {hp,turn,round,dt,t}
  }
  return {sceneFor,draw}
})()

