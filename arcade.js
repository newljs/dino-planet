// 街机模式按 60 Hz 结算。双方先同时行动，再一起判定命中，允许同时击倒。
const DinoArcade=(()=>{
  const moves={
    light:{wind:7, duration:23, reach:67, damage:8, push:28, stun:9},
    heavy:{wind:17,duration:43,reach:112,damage:15,push:67,stun:16},
    special:{wind:23,duration:55,reach:218,damage:23,push:104,stun:22}
  }
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  const ranged=kind=>['stomp','wave','roar'].includes(kind)
  const cooldown=360, roundSeconds=180, stages=30

  // 队战按胜负已定的局数换人。闯关只在玩家获胜时推进，重试保留同一个对手。
  function series(teams,cleared=0) {
    const challenge=teams[0].length===1
    const wins=[challenge?cleared:0,0]
    return {
      wins,
      get complete(){return challenge?wins[0]===stages:wins.includes(2)},
      get index(){return wins[0]+wins[1]},
      get pair(){
        if (this.complete) return null
        return [teams[0][challenge?0:this.index],teams[1][this.index]]
      },
      record(winner) {
        if (this.complete || winner===-1 || (challenge && winner===1)) return
        wins[winner]++
      }
    }
  }
  function create(pair,difficulty=1,random=Math.random) {
    const models=pair.map(d=>DinoRig.models[d.id])
    const gap=models.reduce((sum,m)=>sum+m.reach*m.size*.82,0)
    const players=pair.map((d,i)=>({
      d,model:models[i],dir:i?-1:1,x:i?899:301,hp:100,height:0,vy:0,
      speed:3.9+d.speed*.021,phase:0,run:0,guard:false,attack:null,stun:0,
      recoil:0,flash:0,cool:0,landing:0,lean:0,brace:0
    }))
    const game={players,gap,ticks:0,remaining:roundSeconds*60,winner:null,impact:null,impacts:[],
      scene:{models,match:{pair},end:Infinity},events:[]}
    let think=0,plan={}
    function computer() {
      const [rival,me]=players
      const distance=me.x-rival.x-gap
      const chance=random()
      if (--think>0) return plan
      think=[23,14,8][difficulty]+Math.floor(chance*9)
      if (rival.attack && rival.attack.age<rival.attack.wind && distance<240 &&
          random()<[.14,.46,.78][difficulty]) plan={guard:true}
      else if (distance>95 && (distance>330 || chance<.78)) plan={left:true}
      else if (distance<60 && chance<.13) plan={right:true, jump:chance<.05}
      else if (chance<[.49,.29,.16][difficulty]) plan={guard:true}
      else if (!me.cool && (distance>95 || chance>.73)) plan={special:true}
      else if (distance>95) plan={left:true}
      else if (distance>55 || chance>.61) plan={heavy:true}
      else plan={light:true}
      return plan
    }
    function act(p,input) {
      const lastX=p.x
      if (p.cool) p.cool--
      if (p.flash) p.flash--
      if (p.stun) p.stun--
      if (p.attack && ++p.attack.age>=p.attack.duration) p.attack=null
      p.run=0
      p.guard=!p.stun && !p.attack && !p.height && !!input.guard
      if (!p.attack && !p.stun && !p.guard) {
        if (input.jump && !p.height) {
          p.vy=12.8
          game.events.push('step')
        }
        const name=input.special && !p.cool?'special':input.heavy?'heavy':input.light?'light':null
        if (name) {
          const kind=name==='special'?p.model.special:name==='heavy'?'slash':'dash'
          p.attack={...moves[name],name,kind,age:0}
          if (name==='special') {
            p.cool=cooldown
            if (ranged(kind)) p.attack.reach=382
          }
          game.events.push(name==='special'?'call':'rush')
        } else {
          const dx=(input.right?1:0)-(input.left?1:0)
          p.x+=dx*p.speed
          p.run=Math.abs(dx)
        }
      }
      const a=p.attack
      if (a && a.age<a.wind && a.age>=a.wind-8 && !ranged(a.kind))
        p.x+=p.dir*(a.name==='special'?13:a.name==='heavy'?5:2)
      p.x=clamp(p.x+p.recoil,148,1052)
      p.recoil*=.8
      const height=p.height
      p.height=Math.max(0,p.height+p.vy)
      p.vy=p.height?p.vy-.64:0
      p.landing=height && !p.height?14:Math.max(0,p.landing-1)
      p.brace+=((p.guard?1:0)-p.brace)*.45
      p.lean+=((p.x-lastX)*p.dir/p.speed-p.lean)*.24
    }
    function step(first={},second) {
      if (game.winner!==null) return
      game.events.length=0
      game.ticks++
      game.remaining--
      if (game.impact && ++game.impact.age>=40) game.impact=null
      while (game.impacts.length && game.ticks-game.impacts[0].tick>=40) game.impacts.shift()
      const [left,right]=players
      const previous=[left.x,right.x]
      const inputs=[first,second??computer()]
      players.forEach((p,i)=>act(p,inputs[i]))
      if (right.x-left.x<gap) {
        left.x=clamp((left.x+right.x-gap)/2,148,1052-gap)
        right.x=left.x+gap
      }
      players.forEach((p,i)=>{
        const distance=(p.x-previous[i])*p.dir
        if (!p.height && p.run) {
          p.run=clamp(Math.abs(distance)/p.speed,0,1)
          p.phase+=distance*Math.PI/(2*(p.model.quad?27:33)*p.model.size*.85)
        }
      })
      const hits=players.map((p,i)=>{
        const a=p.attack,other=players[1-i]
        if (!a || a.age!==a.wind || right.x-left.x-gap>a.reach) return
        if (Math.abs(p.height-other.height)>(a.kind==='stomp'?45:a.name==='light'?80:109)) return
        const guard=other.guard
        const damage=Math.round(a.damage*(1+(p.d.power-other.d.defense)*.004))
        return {attacker:i,kind:a.kind,boost:a.name==='special',guard,age:0,
          loss:guard?Math.floor(damage*.19):damage,push:a.push,stun:a.stun}
      })
      for (const hit of hits) {
        if (!hit) continue
        const target=players[1-hit.attacker]
        hit.loss=Math.min(target.hp,hit.loss)
        target.hp-=hit.loss
        target.recoil=-target.dir*hit.push*(hit.guard?.07:.2)
        if (!hit.guard) {
          target.attack=null
          target.stun=hit.stun
          target.flash=15
        }
        game.impact=hit
        game.impacts.push({...hit,tick:game.ticks,x:target.x,y:-target.height})
        game.events.push(hit.guard?'shield':hit.boost?'heavy':'hit')
      }
      if (!left.hp || !right.hp || !game.remaining)
        game.winner=left.hp===right.hp?-1:left.hp>right.hp?0:1
    }
    game.step=step
    return game
  }

  function frame(game,reduced,after=0,ready=0) {
    const {players,ticks,impact}=game
    const time=ticks/60+after-ready/60
    const poses=players.map((p,i)=>{
      const a=p.attack
      const age=a?a.age+after*60:0
      const charge=a?Math.min(1,age/a.wind):0
      const wind=Math.sin(Math.PI*charge)**2
      const strike=a?clamp(1-Math.abs(age-a.wind)/(age<a.wind?6:14),0,1):0
      const hit=clamp(p.flash/15-after*4,0,1)
      const stomp=a?.kind==='stomp',leap=a?.kind==='leap'
      const spin=a?.kind==='tail'?clamp((age-9)/12,0,1)*clamp((43-age)/16,0,1):0
      const landing=p.landing?(14-p.landing)/60+after:1
      const compress=Math.sin(Math.PI*Math.min(1,landing/.22))**2
      const jump=Math.max(0,p.height+after*60*p.vy-1152*after*after)
      const rise=clamp(p.vy/13,-1,1)
      const force=a?.name==='light'?.57:1
      const mouth=a?.kind==='ram'?.14:a?.kind==='roar'?1:.76
      const posture=clamp(p.lean,-1,1)*.09-.16*rise-.17*wind+.13*strike-.22*hit
      const pose={time,x:p.x,y:-jump-(reduced?0:wind*(leap?75:stomp?42:0)),dir:p.dir,phase:p.phase,
        run:jump?.26:p.run,crouch:p.brace*.86+wind*(stomp?0:.56)+hit*.37+.62*compress+(stomp?.8*strike:0),
        lift:stomp?wind:.08,tilt:reduced?0:posture-(stomp?.21*wind:0),
        swing:1.48*strike*force-.59*wind-.46*hit,open:.09+.05*Math.sin(time*4+i)+mouth*strike+.31*hit,
        blink:hit>.45||Math.abs(time+i*1.63+p.d.id*.38)%3.7<.09,attack:strike*force,hit,spin:reduced?0:spin,brace:p.brace,
        guard:p.guard,kind:a?.kind,skill:a?.name==='special',charge,landing,
        contact:a?(age-a.wind)/60:1}
      if(ready && !reduced){
        const u=clamp((120-ready)/34,0,1)
        const travel=157*(1-u)**2
        const greet=Math.sin(Math.PI*clamp((120-ready-30-i*19)/42,0,1))**2
        pose.x-=p.dir*travel
        pose.run=1-u
        pose.phase=-travel*Math.PI/(2*(p.model.quad?27:33)*p.model.size*.85)
        pose.lift+=greet*.88
        pose.tilt-=greet*.12
        pose.open+=greet*.83
      }
      return pose
    })
    const dt=impact?impact.age/60+after:-1
    return {poses,turn:impact,dt,t:(impact?.kind==='tail' ? .91 : .84)+dt,
      impacts:game.impacts.map(h=>({...h,dt:(ticks-h.tick)/60+after})),after,victor:game.winner,live:true}
  }
  return {create,frame,cooldown,roundSeconds,stages,series}
})()
