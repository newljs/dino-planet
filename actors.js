// Articulated characters. All model coordinates face right with the ground at y=0.
const DinoRig=(()=>{
  const {cos,sin,PI,hypot}=Math
  // Body plan, skin, accent, size, signature motion, head ornament.
  const models=[
    'rex 79c448 31864a 113 roar ridge',
    'horn 54ade9 2562ba 110 ram trike',
    'plate f49a37 ec4c27 109 tail plates',
    'long ad89de 7352be 107 stomp spots',
    'swift 39bfd1 1764b2 86 leap plume',
    'armor d99547 8b5635 108 tail club',
    'snout eb5939 ffaa23 108 wave sail',
    'duck f2be55 e45d39 103 roar tube',
    'rex e98a3a aa3729 104 roar brows',
    'swift b97a47 814631 84 dash stripe',
    'graze 99bf51 428553 97 stomp spots',
    'swift e87536 893e2a 96 dash stripe',
    'swift f9b447 b55c27 76 leap spots',
    'swift a66ad1 7438a6 94 dash crest',
    'graze 6cbe96 247c65 90 leap stripe',
    'swift 4faedf f54f4a 96 dash crest',
    'rex 82ad73 b44c32 96 ram nose',
    'swift 9ac741 318641 74 leap stripe',
    'long 41b6af 157e87 98 tail spots',
    'long 729acd 3a619b 106 stomp stripe',
    'long eaa641 b1622c 100 stomp spots',
    'long 80b966 448748 109 wave stripe',
    'plate f5c740 df6227 99 tail spikes',
    'bird ea8132 b63e23 78 leap plume',
    'rex e98a39 943724 105 leap ridge',
    'plate 7fbb59 d7713c 96 tail plates',
    'rex 996ac8 5c3b8c 98 dash stripe',
    'rex d55f42 863727 102 ram bull',
    'rex 6598c2 374a7e 115 roar stripe',
    'bird f0ba59 9f5328 101 slash claws',
    'duck 61be7e 258064 102 slash thumb',
    'swift ed9b42 b95124 93 ram dome',
    'horn ef8280 c8324e 101 ram styra',
    'bird 50b9d8 e94947 84 tail crest',
    'bird 587ccc 303363 78 leap wings',
    'bird e7b56d 975542 93 dash plume',
    'rex 459ca8 206073 111 roar brow',
    'snout 91b556 476731 103 wave stripe',
    'swift eb8b43 b63c29 91 leap plume',
    'duck 71ba80 d66039 106 roar stripe',
    'horn dcb56e 9c673d 85 ram frill',
    'swift eab148 c86527 82 tail beak',
    'long 93a8c2 526387 111 stomp spots',
    'long 76b956 e8682c 98 tail spine',
    'rex 9475c6 634392 105 leap plume'
  ].map((row,id)=>{
    const [type,skin,accent,size,special,crest]=row.split(' ')
    const tint=(hex,p)=>'#'+hex.match(/../g).map(n=>Math.round(p<0?parseInt(n,16)*(1+p):parseInt(n,16)*(1-p)+p*255).toString(16).padStart(2,'0')).join('')
    const quad=['horn','plate','armor','long'].includes(type)
    const reach={horn:205,plate:171,armor:180,long:157,rex:185,swift:176,duck:163,graze:155,bird:155,snout:211}[type]
    return {id,type,crest,quad,size:size/100,special,reach,base:'#'+skin,hi:tint(skin,.48),dark:tint(skin,-.32),shade:tint(skin,-.49),ink:tint(skin,-.69),accent:'#'+accent,ah:tint(accent,.36),ad:tint(accent,-.42)}
  })
  let c,m
  const paths=new Map()
  const cream='#ffebb0',tooth='#fff8dc'
  function draw(p,fill,stroke=m.ink,w=3.6){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke&&w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function shape(s,...style){
    if(!paths.has(s)) paths.set(s,new Path2D(s))
    draw(paths.get(s),...style)
  }
  function oval(x,y,w,h,fill,stroke=null,line=3,angle=0){
    const p=new Path2D()
    p.ellipse(x,y,w,h,angle,0,PI*2)
    draw(p,fill,stroke,line)
  }
  function grad(a,b,...stops){
    const g=c.createLinearGradient(0,a,0,b)
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col))
    return g
  }
  function skin(a,b){return grad(a,b,m.hi,m.base,m.base,m.dark)}
  function at(x,y,angle=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)}
  function end(){c.restore()}
  function horn(x,y,angle,sz,color=tooth){
    at(x,y,angle,sz)
    shape('M-10 2 Q-6 -29 6 -44 Q5 -22 11 2 Q0 10 -10 2Z',grad(-37,3,color,color,'#d5a668'),m.ink,2.8)
    end()
  }
  // Plant the feet first, then solve a two-link joint toward each ankle.
  function leg(x,y,footX,footY,front,far,wide,lean){
    const dx=footX-x,dy=footY-y-13
    const l=hypot(dx,dy)||1, r=wide?22:17
    const bend=Math.sqrt(Math.max(16,(wide?53:59)**2-l*l*.25))*(front?-.49:wide?.4:.89)
    const kx=x+dx*.5+dy/l*bend,ky=y+dy*.5-dx/l*bend
    const p=new Path2D()
    p.moveTo(x,y)
    p.quadraticCurveTo(kx*1.5-(x+footX)*.25,ky*1.5-(y+footY-13)*.25,footX,footY-14)
    const col=far?m.shade:m.base
    draw(p,null,m.ink,r*2+5)
    draw(p,null,far?m.shade:grad(y,footY,m.base,m.base,m.dark),r*2-2)
    if(!front){
      at(x,y,Math.atan2(y-ky,x-kx)+PI/2)
      oval(0,9,wide?29:32,wide?38:45,far?col:skin(-22,57),m.ink,3)
      if(!far){
        oval(-9,0,6,10,m.dark,null,0,-.37)
        oval(-3,15,4,5,m.dark)
        oval(4,-8,8,3,'#ffffff55')
      }
      end()
    }
    at(footX,footY,lean)
    shape('M-17 -21 Q-20 -3 -13 -1 Q6 2 31 -1 Q37 -14 15 -16 L14 -22',far?col:grad(-23,0,m.base,m.dark),m.ink,3)
    for(let i=0;i<3;i++) {
      at(5+i*10,-1,0,.84-i*.045)
      shape('M-3 0 Q-1 -20 11 -1Z',far?'#ceb986':tooth,m.ink,2.2)
      end()
    }
    end()
  }
  function arm(far,angle,flap){
    const wing=m.type==='bird'&&m.crest!=='claws'
    const scale=m.type==='rex'?.72:1
    at(far?54:37,far?-3:4,angle+(far?-.29:.16),scale)
    if(wing){
      c.rotate(-flap*1.7)
      shape('M0 -12 Q-32 -20 -90 -3 Q-77 7 -56 8 Q-77 19 -85 28 Q-65 31 -39 22 L-59 43 Q-21 40 7 8Z',grad(-15,38,m.hi,m.accent,m.ad))
      shape('M6 -12 Q-28 -17 -60 -2 Q-47 4 -30 1 L-40 13 Q-6 11 10 4',m.base)
    }else{
      shape('M-9 -6 Q-19 31 5 38 L35 40 Q51 34 34 23 L13 18 L12 -4',far?m.shade:skin(-8,41),m.ink,3.5)
      for(let i=0;i<3;i++){
        at(29+9*i,32-i*3,-.4,m.crest==='claws'?1.8:m.crest==='thumb'&&i===2?1.36:.73)
        shape('M-3 0 Q-2 14 9 20 Q6 9 8 -1Z',tooth,m.ink,2.2)
        end()
      }
    }
    end()
  }
  function tail(bob,sweep){
    const len=m.type==='long'?262:m.type==='horn'?162:223
    const ty=-8+bob*19-sweep*28
    const p=new Path2D()
    p.moveTo(-39,-44)
    p.bezierCurveTo(-114,-44,-154,ty+42,-len,ty)
    p.bezierCurveTo(-len+24,ty+42,-127,76,-28,38)
    p.closePath()
    draw(p,skin(-37,65))
    c.save()
    c.clip(p)
    for(let i=0;i<5;i++){
      at(-98-25*i,-36+i*6+ty*i*.18,-.22,1-i*.08)
      shape('M-11 -25 L14 -22 Q16 7 5 43 Q-6 20 -11 -25',m.dark,null)
      end()
    }
    end()
    if(m.crest==='club'){
      at(-len+14,ty+9,.22)
      oval(0,0,40,28,grad(-24,26,m.ah,m.accent,m.ad),m.ink,4)
      for(let i=-1;i<=1;i++)oval(21*i,-9+3*Math.abs(i),9,8,m.ah,m.ad,2)
      end()
    }
    if(m.type==='plate'||m.crest==='beak') {
      for(let i=0;i<4;i++) horn(-len+18+i*13,ty+9+i*2,(i%2?-.3:-1.25),m.crest==='beak'?.45:1,m.crest==='beak'?m.accent:tooth)
    }
    if(m.type==='bird'||m.crest==='plume'){
      at(-len+32,ty+15,.18)
      shape('M32 6 Q-31 -28 -60 -15 L-42 0 L-58 6 Q-28 20 32 6Z',grad(-13,14,m.ah,m.accent,m.ad),m.ink,2.8)
      end()
    }
  }
  function back(){
    if(m.crest==='sail'){
      shape('M-130 -12 Q-102 -119 -54 -121 Q11 -127 61 -43Z',grad(-120,-13,m.ah,m.accent,m.base))
      for(let i=-2;i<=2;i++){
        at(-30,-31,i*.36)
        shape('M-13 0 L0 -81 L10 0',m.dark,null)
        end()
      }
    }
    if(m.type==='plate'){
      for(let i=0;i<8;i++){
        const k=(i-4.5)/4
        at(-158+i*32,-54+k*k*41,k*.7,1.09-.43*k*k)
        if(m.crest==='spikes')horn(0,0,-.5,1.5,m.ah)
        else{
          shape('M-20 8 Q-40 -27 -3 -65 Q7 -73 26 -29 L19 9Z',grad(-62,4,m.ah,m.accent,m.ad))
          shape('M-10 -11 L-4 -53 L0 -16 L11 -35 L6 -8Z','#ffde826e',null)
        }
        end()
      }
    }
    if(m.type==='armor'){
      for(let i=-3;i<=3;i++)horn(i*25,-60+i*i*3.5,i*.2,.69)
    }
  }
  function torso() {
    const p='M-97 -21 C-83 -81 38 -86 79 -38 C117 7 71 59 21 60 Q-82 68 -97 -21Z'
    shape(p,skin(-80,60))
    c.save()
    c.clip(paths.get(p))
    shape('M-82 11 Q25 60 87 -23 L100 80 L-74 76Z',grad(19,66,cream,'#dfaf6c'),null)
    if(m.type==='armor'){
      shape('M-111 -74 L89 -82 L95 -13 Q1 10 -102 -5Z',grad(-66,0,m.ah,m.ad),m.ink,3)
      for(let j=0;j<2;j++)for(let i=-3;i<=2;i++){
        oval(i*30+j*13,-47+j*27+i*i,13,11,m.ah,m.ad,3)
      }
    }else for(let i=-2;i<=2;i++){
      at(i*28-8,-66+i*i*4,-i*.11,1)
      if(m.crest!=='spots')shape('M-14 -13 Q-13 19 0 32 Q12 18 12 -16Z',m.dark,null)
      oval(0,22,7,8,m.dark)
      oval(11,35,4,4,m.dark)
      oval(5,43,3,3,m.hi)
      end()
    }
    end()
    shape('M-74 -46 Q-47 -73 -4 -66',null,'#fff5ae88',4)
  }
  function headgear() {
    const {type,crest}=m
    if(type==='horn') {
      at(-16,0,-.37)
      oval(-22,-26,52,78,grad(-100,35,m.ah,m.accent,m.ad),m.ink,5)
      oval(-19,-24,37,60,m.base,m.ad,3)
      for(let i=0;i<8;i++){
        const a=-2.05+i*.34
        const x=-22+48*sin(a),y=-26-74*cos(a)
        horn(x,y,a,crest==='styra'?1.07:.46)
        oval(-22+32*sin(a),-26-48*cos(a),6,12,m.hi,null,0,a)
      }
      end()
      if(crest==='trike')horn(28,-57,1.04,1.8)
    }
    if(crest==='dome')oval(2,-49,53,36,grad(-89,-25,'#ffffe5','#eac891'),m.ink,4)
    if(crest==='tube')shape('M25 -53 Q-33 -117 -125 -78 Q-140 -62 -117 -60 Q-47 -64 -22 -32Z',grad(-99,-41,m.ah,m.accent,m.ad))
    if(crest==='crest')shape('M-30 -43 Q-55 -105 3 -87 Q31 -113 50 -51Z',grad(-98,-43,m.ah,m.accent,m.ad))
    if(['plume','wings','claws'].includes(crest)){
      shape('M37 -43 Q-9 -105 -74 -65 L-43 -51 Q-79 -54 -93 -24 L-55 -28 L-79 1 L-23 -7Z',grad(-78,-2,m.ah,m.accent,m.ad))
    }
  }
  function eye(closed,angry){
    at(13,-28,0,1.04)
    if(closed)shape('M-14 2 Q0 -12 15 4',null,m.ink,5)
    else{
      oval(0,0,18,21,'#fffdf4',m.ink,3.5)
      oval(4,1,13,17,grad(-13,15,'#482534','#fbab23'),'#482734',2)
      oval(6,0,9,13,'#252033')
      oval(1,-7,5,5,'white')
      oval(10,6,2.3,2.3,'white')
    }
    at(0,-24,angry*.29-.09)
    shape('M-22 7 Q-14 -10 10 -5 L22 1',null,m.ink,5.5)
    end()
    end()
  }
  function head(jaw,closed,angry){
    const {type,crest}=m
    const teeth=['rex','snout','swift'].includes(type)&&!['dome','beak'].includes(crest)
    const beak=['horn','bird','duck'].includes(type)||crest==='beak'
    headgear()
    at(3,3)
    // Mouth lining and tongue connect the two separately rotating jaws.
    const mouth=new Path2D()
    mouth.moveTo(0,3)
    mouth.lineTo(88,-7)
    mouth.quadraticCurveTo(75,12+24*jaw,70*cos(jaw*.69),16+64*jaw)
    mouth.lineTo(-8,15)
    draw(mouth,'#6d2336',m.ink,2)
    c.rotate(jaw*.68)
    oval(45,10,29,10,'#f67778')
    if(teeth)for(let i=0;i<5;i++){
      at(30+13*i,11,0,.63)
      shape('M-8 0 L0 -16 Q9 -5 8 2Z',tooth,m.ink,2)
      end()
    }
    shape('M-22 -3 Q26 14 98 4 Q98 36 32 35 Q-10 31 -22 -3Z',grad(6,37,'#fff8cb','#f3c776'))
    end()
    if(teeth) for(let i=0;i<6;i++){
      at(24+i*14,7+sin(i*.5)*3,0,.85+(i%2)*.22)
      shape('M-9 -5 Q-8 7 1 16 Q8 7 8 -5Z',tooth,m.ink,2.2)
      end()
    }
    shape('M-38 13 Q-64 -50 -9 -64 Q28 -73 48 -47 C86 -50 116 -45 111 -9 Q110 6 93 6 Q35 15 10 4 Q-3 2 -10 13',skin(-70,30))
    shape('M-37 1 Q-45 21 -13 28 Q5 29 9 4',grad(-1,35,m.base,m.dark),null)
    shape('M-1 8 Q6 0 15 5',null,m.ink,3.2)
    shape('M-34 -42 Q-14 -63 13 -58 M65 -40 Q86 -44 97 -33',null,'#fffce079',5)
    if(beak)shape('M66 -36 Q120 -44 112 17 Q94 -1 63 10 L75 -8Z',grad(-39,18,'#ffdf90','#de7e35'))
    if(crest==='nose'||crest==='styra'||crest==='trike') horn(83,-40,.51,crest==='styra'?1.59:.84)
    if(crest==='bull') horn(-15,-50,-.56,1.22,'#775140')
    if(crest==='trike') horn(-7,-49,.96,1.91)
    if(['brows','brow','ridge'].includes(crest)){
      shape('M-24 -48 L-34 -68 L-6 -56 L-8 -74 L26 -54Z',m.accent,m.ink,3)
    }
    eye(closed,angry)
    oval(91,-22,6,4,m.ink,null,0,.48)
    oval(50,-16,4,4,m.dark)
    oval(57,-24,2.5,2.5,m.dark)
    oval(41,-20,3,3,m.hi)
    oval(-15,-4,12,6,'#ffb27caa')
  }
  function neck(x,y){
    const long=m.type==='long', width=long?46:62
    if(m.crest==='spine')for(let i=0;i<6;i++)horn(15+i*7,-39-i*20,-.75,.89,m.ah)
    const line=new Path2D()
    line.moveTo(44,-9)
    line.bezierCurveTo(72,-18,x-(long?58:27),y,x,y)
    draw(line,null,m.ink,width+7)
    draw(line,null,m.base,width)
    const belly=new Path2D()
    belly.moveTo(48,14)
    belly.bezierCurveTo(79,-3,x-(long?43:13),y+width*.32,x,y+width*.31)
    draw(belly,null,cream,width*.29)
    if(long){
      for(let i=0;i<5;i++)oval(52+(x-85)*i*.17,-42+(y+65)*i*.2,5,7,m.dark)
    }
  }
  function paint(ctx,id,p){
    c=ctx;m=models[id]
    const {type,quad,size}=m
    const {time,x,y,dir,run,phase,crouch,lift,tilt,swing,open,hit,blink,attack,spin,brace}=p
    const wing=type==='bird',long=type==='long',low=type==='plate'||type==='armor'
    const breath=sin(time*4.6+id)
    const yaw=cos(spin*PI)
    const jump=Math.max(0,-y)
    const baseY=-(quad?102:111)+breath*3+crouch*25-lift*15+Math.abs(sin(phase))*run*9
    const shift=crouch*9+attack*13-hit*12
    at(x,460+y,0,dir*size,size)
    c.lineJoin='round';c.lineCap='round'
    const profile=Math.abs(yaw)
    c.scale(yaw<0?-1:1,1)
    const limb=(front,far)=>{
      const ax=(front?55:quad?-49:-27)*profile
      const side=(far?1:-1)
      const cycle=phase+(far?PI:0)+(front?PI:0)
      const spread=(quad?15:31)*side*profile+47*(1-profile)*side
      const offset=run*36*cos(cycle)
      const raised=run*Math.max(0,sin(cycle))*32+Math.min(1,jump/35)*(far?12:27)
      const high=front?Math.max(0,-tilt*110):0
      leg(ax+shift,baseY+14+ax*tilt,ax+spread+offset, -raised-high+(far?-7:0),front,far,quad,raised*.006)
    }
    limb(false,true)
    if(quad)limb(true,true)
    at(shift,baseY,tilt)
    if(!quad&&profile>.66)arm(true,-swing*.86,Math.sin(time*19)*.56+.5)
    if(profile>.67) {
      at(0,0,0,profile,1)
      tail(sin(time*5+id)+tilt,spin)
      end()
    }
    at(0,0,0,.78+.22*profile,1)
    back()
    torso()
    end()
    const nx=((low?103:long?102:quad?94:79)+attack*9-hit*13)*profile
    const ny=(low?-8:long?-143:quad?-19:wing||type==='graze'?-90:-68)+breath*3+crouch*15-lift*12
    if(profile>.37){
      neck(nx,ny)
      const scale=low?.63:long?.61:type==='swift'||type==='graze'||wing||type==='duck'?.8:1
      at(nx,ny,crouch*.19-open*.16+hit*.18+breath*.025,(type==='snout'?1.28:1)*scale*profile,(type==='snout'?.79:1)*scale)
      head(open,blink,attack+brace)
      end()
    }
    if(profile<=.67){
      // On the turn, the rump and tail pass in front of the shoulders.
      at(0,0,0,.24+profile*.71,1)
      tail(sin(time*5+id)+tilt,spin)
      end()
    }
    end()
    if(quad)limb(true,false)
    limb(false,false)
    if(!quad&&profile>.66){
      at(shift,baseY,tilt)
      arm(false,-swing*1.31+.16*sin(phase)*run,.45+sin(time*17)*.48)
      end()
    }
    end()
  }
  return {paint,models}
})()
