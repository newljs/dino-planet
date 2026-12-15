// All effects are synthesized locally. Cue times use the same clock as the poses.
const DinoAudio=(()=>{
  const rate=24000, tau=2*Math.PI
  const {sin,exp,floor,abs}=Math
  const cache=new Map()
  function effect(kind,pitch=1){
    const key=kind+pitch
    if(cache.has(key))return cache.get(key)
    let seed=271916
    const noise=()=>((seed=Math.imul(16807,seed)>>>0)/2147483648-1)
    function sample(duration,fn){
      const out=new Float32Array(Math.ceil(rate*duration))
      for(let i=0;i<out.length;i++){
        const t=i/rate
        out[i]=fn(t,t/duration)*Math.min(1,t*290,(duration-t)*80)
      }
      cache.set(key,out)
      return out
    }
    let phase=0,low=0,high=0
    if(kind==='call'||kind==='cry'){
      // Irregular vocal pulses, air noise and moving throat resonances.
      const short=kind==='cry'
      let a=0,b=0,d=0,e=0,drift=0,sub=0,rasp=0
      return sample(short?.39:.84,(t,u)=>{
        drift=.987*drift+.013*noise()
        const f=pitch*(short?115:59)*(.48+.89*sin((.2+u*.75)*Math.PI)+.19*sin(7*u)+.13*sin(t*88)+drift*1.35)
        phase+=f/rate
        sub+=f*(.67+.23*sin(t*41))/rate
        const pulse=phase-floor(phase)
        const throat=.51+.36*sin(phase*tau)+.24*sin(sub*tau)
        const wind=noise()
        rasp+=.38*(wind-rasp)
        const src=(exp(-pulse*12)-.08)*1.39+wind*(.23+throat*.58+u*.2)
        const vowel=.93+.33*sin(u*4.9)+drift*.13
        const ra=2*.976*Math.cos(tau*415*pitch*vowel/rate)
        const rd=2*.968*Math.cos(tau*(short?1580:1015)*pitch*vowel/rate)
        const s=ra*a-.976**2*b+src
        b=a;a=s
        const r=rd*d-.968**2*e+src
        e=d;d=r
        const env=Math.min(1,u*7)*Math.min(1,(1-u)*2.5)*(1+.18*sin(137*t)+.11*sin(234*t))
        return env*(.37*Math.tanh(.032*a+.044*d)+sin(phase*tau)*.16+rasp*throat*.059+sin(sub*tau)*.14)
      })
    }
    if(kind==='rush'||kind==='splash'){
      return sample(kind==='rush'?.41:.56,(t,u)=>{
        const wind=noise()
        low+=(wind-low)*(.05+.54*u*u)
        high+=(low-high)*.034
        return (low-high)*sin(Math.PI*u)**1.6*(kind==='splash'?.61:.4)
      })
    }
    if(kind==='shield'||kind==='chime'){
      return sample(.64,t=>{
        const f=(kind==='shield'?692:478)*tau*t*pitch
        return (.36*sin(f)+.18*sin(f*1.51)+.08*sin(f*3.07))*exp(-7*t)
      })
    }
    const [base,drop,decay,air]=({
      step:[75,95,22,.45],hit:[60,174,12,.75],heavy:[45,155,8,1],drum:[94,84,18,.12],tap:[266,90,42,.38]
    })[kind]
    return sample(5.6/decay,t=>{
      phase+=tau*pitch*(base+drop*exp(-47*t))/rate
      const w=noise()
      low+=(w-low)*.19
      return (.52*sin(phase)+.19*sin(phase*2.05)+low*air)*exp(-decay*t)+air*.58*w*exp(-96*t)
    })
  }
  function render(scene,speed){
    const mix=new Float32Array(Math.ceil(scene.duration*rate/speed))
    function add(time,kind,vol,pitch=1){
      const data=effect(kind,pitch), start=Math.round(time*rate/speed)
      for(let i=0;i<data.length&&i+start<mix.length;i++)mix[i+start]+=data[i]*vol
    }
    const voices=scene.models.map(m=>m.size>1.09?.84:m.size<.9?1.58:m.size<1?1.23:1)
    for(let i=0;i<5;i++) add(.07+.135*i,'step',.34,voices[i%2])
    add(.64,'call',.72,voices[0])
    add(1.2,'call',.65,voices[1])
    add(1.69,'chime',.23,1.5)
    // Light percussion and a short pitched call at the start of each measure.
    for(let t=0,n=0;t<scene.end;t+=.244,n++){
      add(t,n%2?'tap':'drum',n%2?.07:.15,n%4?.88:1.2)
      if(n%4===0)add(t,'chime',.073,[.5,.75,.66,.75,.5,.84,.75,.66][(n/4)%8])
    }
    for(const turn of scene.turns){
      const {start,kind,attacker:i,guard,boost}=turn
      const pitch=voices[i]
      const at=start+scene.contact
      if(['roar','wave'].includes(kind)){
        add(start+.37,'call',.87,pitch)
        add(start+.53,'splash',.63)
      }else{
        add(start+.29,'step',.48,pitch)
        add(start+.51,'step',.51,pitch)
        add(at-.34,'rush',.84)
        if(kind==='leap'||kind==='dash'||kind==='ram')add(start+.44,'cry',.52,pitch)
      }
      if(kind==='stomp')add(at-.12,'heavy',.55)
      add(at,boost||kind==='stomp'?'heavy':'hit',guard?.41:.85)
      if(guard){add(at,'shield',.68);add(at+.065,'shield',.35,1.5)}
      if(boost)add(at+.09,'hit',.52,1.22)
      if(!guard)add(at+.08,'cry',.36,voices[1-i])
      add(at+.43,'step',.29,pitch)
      add(at+.68,'step',.3,pitch)
    }
    add(scene.end,'call',.73,voices[scene.victor])
    for(const [i,p] of [1,1.26,1.5,2].entries())add(scene.end+.36+i*.165,'chime',.47,p)
    for(let i=0;i<mix.length;i++)mix[i]=.94*Math.tanh(mix[i]*1.25)
    return mix
  }
  function track(scene){
    let active,lastRate,buffer
    function stop(){
      if(active){active.stop();active.disconnect();active=null}
    }
    function play(ctx,time,speed){
      stop()
      if(!ctx||time>=scene.duration)return
      if(lastRate!==speed){
        const pcm=render(scene,speed)
        buffer=ctx.createBuffer(1,pcm.length,rate)
        buffer.copyToChannel(pcm,0)
        lastRate=speed
      }
      active=ctx.createBufferSource()
      active.buffer=buffer
      active.connect(ctx.destination)
      active.start(0,time/speed)
    }
    return {stop,play}
  }
  function playEffect(ctx,kind) {
    const samples=effect(kind)
    const buffer=ctx.createBuffer(1,samples.length,rate)
    buffer.copyToChannel(samples,0)
    const src=ctx.createBufferSource(),gain=ctx.createGain()
    src.buffer=buffer
    gain.gain.value=.58
    src.connect(gain).connect(ctx.destination)
    src.start()
  }
  return {track,render,rate,playEffect}
})()


