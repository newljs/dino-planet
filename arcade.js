// 街机模式按 60 Hz 结算。双方先同时行动，再一起判定命中，允许同时击倒。
const DinoArcade=(()=>{
  const moves={
    light:{wind:7,duration:23,reach:67,damage:8,push:28,stun:9},
    heavy:{wind:17,duration:43,reach:112,damage:15,push:67,stun:16},
    special:{wind:23,duration:55,reach:218,damage:23,push:104,stun:22},
    // 蹲下攻击：下段，跳起可躲，站立轻击会被蹲下躲开
    crouchLight:{wind:5,duration:20,reach:64,damage:6,push:22,stun:8,low:true,maxHeight:50},
    crouchHeavy:{wind:14,duration:40,reach:122,damage:13,push:56,stun:20,low:true,maxHeight:46},
    // 空中攻击：跳起轻击与跳起飞击（俯冲）
    airLight:{wind:6,duration:24,reach:86,damage:11,push:30,stun:11,air:true,maxHeight:190},
    airHeavy:{wind:12,duration:38,reach:128,damage:18,push:78,stun:18,air:true,maxHeight:210},
    // 空中翻滚：空中前推 + 重击的变招，两段判定并向前滚翻
    airRoll:{wind:8,duration:36,reach:94,damage:8,push:26,stun:8,air:true,maxHeight:190,
      hit2:{age:20,damage:10,push:54,stun:14}},
    // 空中翻滚变招：后空翻，边退边踢
    backFlip:{wind:7,duration:30,reach:88,damage:12,push:36,stun:12,air:true,maxHeight:190},
    // 蹲下冲刺：贴地滑铲（下段）
    slide:{wind:6,duration:30,reach:92,damage:12,push:44,stun:16,low:true,maxHeight:46},
    // 蹲下 + 专属技：上挑，把对手击飞浮空
    upper:{wind:11,duration:38,reach:84,damage:12,push:20,stun:16,launch:11.2,maxHeight:190},
    // ↓→ + 专属技：强化冲击波，更大更痛
    megaWave:{wind:18,duration:44,reach:0,damage:20,push:70,stun:20,projectile:true,big:true},
    // 冲刺攻击与三连击终结
    dashAttack:{wind:8,duration:32,reach:108,damage:17,push:84,stun:17},
    finisher:{wind:10,duration:34,reach:96,damage:13,push:66,stun:16},
    // ↓→ + 攻击释放的远程冲击波（贴地飞行）
    shockwave:{wind:12,duration:38,reach:0,damage:13,push:46,stun:15,projectile:true}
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
      recoil:0,flash:0,cool:0,landing:0,lean:0,brace:0,
      crouching:false,dash:0,dashCool:0,motion:null,motionTimer:0,
      chain:0,chainTimer:0,prevFwd:false,prevDash:false,fwdTapTimer:0
    }))
    const game={players,gap,ticks:0,remaining:roundSeconds*60,winner:null,impact:null,impacts:[],projectiles:[],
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
    function startAttack(p,name,idx) {
      const kind=name==='special'?p.model.special:
        name==='heavy'||name==='finisher'?'slash':
        name==='crouchLight'?'low':
        name==='crouchHeavy'?'tail':
        name==='airLight'?'aerial':
        name==='airHeavy'?'fly':
        name==='airRoll'||name==='backFlip'?'roll':
        name==='slide'?'slide':
        name==='upper'?'rising':
        name==='shockwave'||name==='megaWave'?'surge':'dash'
      p.attack={...moves[name],name,kind,age:0}
      if (name==='special') {
        p.cool=cooldown
        if (ranged(kind)) p.attack.reach=382
      }
      game.events.push(name==='special'||name==='shockwave'||name==='megaWave'?'call':'rush')
      if (name==='shockwave'||name==='megaWave'||name==='slide') p.crouching=false
    }
    function act(p,input,idx) {
      const lastX=p.x
      if (p.cool) p.cool--
      if (p.flash) p.flash--
      if (p.stun) p.stun--
      if (p.dashCool) p.dashCool--
      if (p.chainTimer) p.chainTimer--
      if (p.motionTimer && --p.motionTimer<=0) p.motion=null
      if (p.attack && ++p.attack.age>=p.attack.duration) p.attack=null
      if (p.attack && (p.attack.name==='shockwave'||p.attack.name==='megaWave') && p.attack.age===p.attack.wind) {
        const big=p.attack.name==='megaWave'
        const mv=big?moves.megaWave:moves.shockwave
        game.projectiles.push({owner:idx,x:p.x+p.dir*(48+p.model.size*74),dir:p.dir,age:0,hit:false,dead:false,
          big,speed:big?9:11,damage:mv.damage,push:mv.push,stun:mv.stun})
        game.events.push('call')
      }
      const fwd=p.dir>0?!!input.right:!!input.left
      const fwdEdge=fwd&&!p.prevFwd
      const dashEdge=!!input.dash&&!p.prevDash
      p.prevFwd=fwd
      p.prevDash=!!input.dash
      if (p.fwdTapTimer>0) p.fwdTapTimer--
      let wantDash=dashEdge
      if (fwdEdge) {
        if (p.fwdTapTimer>0) {wantDash=true;p.fwdTapTimer=0}
        else p.fwdTapTimer=14
      }
      p.run=0
      const airborne=p.height>0
      // 出招 / 跳跃 / 冲刺指令优先于格挡：按出动作时不会因为仍按着身后方向而卡在格挡里
      const specialAction=!!input.special && !airborne && (!!input.down || p.motion==='forward' || !p.cool)
      const wantsAction=!!(input.jump||input.light||input.heavy||specialAction||wantDash)
      p.guard=!p.stun && !p.attack && !airborne && !p.dash && !!input.guard && !wantsAction
      p.crouching=!p.stun && !p.attack && !airborne && !p.dash && !!input.down
      if (!p.attack && !p.stun) {
        if (p.guard) {
          // 向身后拉时可以后退，同时保持格挡
          const dx=(input.right?1:0)-(input.left?1:0)
          if (dx && dx*p.dir<0 && !p.crouching) {
            p.x+=dx*p.speed
            p.run=1
          }
        } else if (p.dash>0) {
          if (input.light||input.heavy||input.special) {
            p.dash=0
            p.chain=0
            startAttack(p,'dashAttack',idx)
          } else {
            p.x+=p.dir*10
            p.run=1
            p.dash--
          }
        } else {
          // 指令记忆：下 → 前，可接攻击放出冲击波
          if (!airborne) {
            if (p.motion==='down' && fwd) {p.motion='forward';p.motionTimer=22}
            else if (input.down) {p.motion='down';p.motionTimer=30}
          } else p.motion=null
          if (wantDash && !p.dashCool && !airborne) {
            if (input.down) {
              p.motion=null
              p.chain=0
              startAttack(p,'slide',idx)
            } else {
              p.dash=12
              p.dashCool=22
              p.motion=null
              p.chain=0
              p.x+=p.dir*10
              p.run=1
              p.dash--
              game.events.push('step')
            }
          } else {
            const wantsJump=input.jump && !p.height
            if (wantsJump) {
              p.vy=12.8
              game.events.push('step')
            }
            const air=p.height>0 || wantsJump
            const back=p.dir>0?!!input.left:!!input.right
            let name=null
            if (p.motion==='forward' && input.special && !air) name='megaWave'
            else if (p.motion==='forward' && (input.light||input.heavy) && !air) name='shockwave'
            else if (input.special && !air && input.down) name='upper'
            else if (input.special && !p.cool && !air) name='special'
            else if (input.heavy) name=air?(fwd?'airRoll':back?'backFlip':'airHeavy'):input.down?'crouchHeavy':'heavy'
            else if (input.light) name=air?'airLight':input.down?'crouchLight':'light'
            if (name==='light') {
              p.chain=p.chainTimer>0?p.chain+1:1
              if (p.chain>=3) {
                name='finisher'
                p.chain=0
                p.chainTimer=0
              } else p.chainTimer=46
            } else p.chain=0
            if (name) {
              if (name==='shockwave'||name==='megaWave') p.motion=null
              startAttack(p,name,idx)
            } else if (!p.crouching) {
              const dx=(input.right?1:0)-(input.left?1:0)
              p.x+=dx*p.speed
              p.run=Math.abs(dx)
            }
          }
        }
      }
      const a=p.attack
      if (a && a.age<a.wind && a.age>=a.wind-8 && !ranged(a.kind) && !a.projectile) {
        const lunge=a.name==='dashAttack'?16:a.name==='airHeavy'?14:a.name==='airRoll'?7:a.name==='special'?13:
          a.name==='heavy'||a.name==='finisher'?5:a.name==='crouchHeavy'?4:
            a.name==='backFlip'||a.name==='slide'?0:2
        p.x+=p.dir*lunge
      }
      if (a && a.name==='airRoll' && a.age>=a.wind) p.x+=p.dir*4.2
      if (a && a.name==='backFlip' && a.age<24) p.x-=p.dir*5.5
      if (a && a.name==='slide' && a.age<24) p.x+=p.dir*(a.age<12?7.5:3.5)
      if (a && a.name==='airHeavy' && p.height>0) p.vy-=.5
      if (a && a.name==='airRoll' && p.height>0) p.vy+=.14
      if (a && a.name==='backFlip' && p.height>0) p.vy+=.1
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
      players.forEach((p,i)=>act(p,inputs[i],i))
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
      const hits=[]
      players.forEach((p,i)=>{
        const a=p.attack,other=players[1-i]
        if (!a || a.projectile) return
        const stage=a.age===a.wind?a:(a.hit2&&a.age===a.hit2.age?a.hit2:null)
        if (!stage || right.x-left.x-gap>a.reach) return
        const limit=a.maxHeight??(a.kind==='stomp'?45:a.name==='light'?80:109)
        if (Math.abs(p.height-other.height)>limit) return
        if (other.crouching && a.name==='light' && !a.air) return
        if (other.attack?.name==='slide' && a.name==='light' && !a.air) return
        const guard=other.guard
        const damage=Math.round(stage.damage*(1+(p.d.power-other.d.defense)*.004))
        hits.push({attacker:i,kind:a.kind,name:a.name,boost:a.name==='special',guard,crouch:other.crouching,age:0,
          loss:guard?Math.floor(damage*.19):damage,push:stage.push,stun:stage.stun,launch:a.launch||0})
      })
      // 远程冲击波：贴地飞行，跳起可躲，蹲下仍会被击中
      for (const pr of game.projectiles) {
        if (pr.dead||pr.hit) continue
        pr.age++
        pr.x+=pr.dir*(pr.speed||11)
        if (pr.x<10||pr.x>1190) {pr.dead=true;continue}
        const target=players[1-pr.owner]
        if (target.height>(pr.big?44:28)) continue
        if (Math.abs(target.x-pr.x)<=38+target.model.size*40+(pr.big?20:0)) {
          pr.hit=true
          const owner=players[pr.owner]
          const guard=target.guard
          const damage=Math.round(pr.damage*(1+(owner.d.power-target.d.defense)*.004))
          hits.push({attacker:pr.owner,kind:'wave',name:pr.big?'megaWave':'shockwave',boost:pr.big,guard,crouch:target.crouching,age:0,
            loss:guard?Math.floor(damage*.19):damage,push:pr.push,stun:pr.stun,launch:0,projectile:true})
        }
      }
      game.projectiles=game.projectiles.filter(pr=>!pr.dead&&!pr.hit)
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
          target.crouching=false
          target.dash=0
          target.motion=null
          target.chain=0
          target.chainTimer=0
          if (hit.launch) {
            target.vy=hit.launch
            target.height=Math.max(target.height,2)
          }
        }
        game.impact=hit
        game.impacts.push({...hit,tick:game.ticks,x:target.x,y:-target.height})
        game.events.push(hit.guard?'shield':hit.boost?'heavy':'hit')
      }
      if (!left.hp || !right.hp || !game.remaining) {
        game.winner=left.hp===right.hp?-1:left.hp>right.hp?0:1
        game.projectiles.length=0
      }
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
      const charge=a?Math.min(1,age/(a.wind||1)):0
      const wind=Math.sin(Math.PI*charge)**2
      const strike=a?clamp(1-Math.abs(age-a.wind)/(age<a.wind?6:14),0,1):0
      const hit=clamp(p.flash/15-after*4,0,1)
      const stomp=a?.kind==='stomp',leap=a?.kind==='leap'
      const spin=a?.kind==='tail'?clamp((age-9)/12,0,1)*clamp((43-age)/16,0,1):0
      const landing=p.landing?(14-p.landing)/60+after:1
      const compress=Math.sin(Math.PI*Math.min(1,landing/.22))**2
      const jump=Math.max(0,p.height+after*60*p.vy-1152*after*after)
      const rise=clamp(p.vy/13,-1,1)
      const force=(a?.name==='light'||a?.name==='crouchLight'||a?.name==='airLight')?.57:1
      const mouth=a?.kind==='ram'?.14:a?.kind==='roar'?1:.76
      const posture=clamp(p.lean,-1,1)*.09-.16*rise-.17*wind+.13*strike-.22*hit
      let crouch=Math.max(p.brace*.86,(p.crouching&&!a)?.95:0)+wind*(stomp?0:.56)+hit*.37+.62*compress+(stomp?.8*strike:0)
      let lift=stomp?wind:.08
      let tilt=reduced?0:posture-(stomp?.21*wind:0)
      let swing=1.48*strike*force-.59*wind-.46*hit
      let open=.09+.05*Math.sin(time*4+i)+mouth*strike+.31*hit
      const spinVal=reduced?0:spin
      const isRoll=a?.name==='airRoll'||a?.name==='backFlip'
      const rollP=isRoll?clamp((age-3)/(a.duration-10),0,1):0
      const rollAngle=reduced?0:(a?.name==='backFlip'?-p.dir:p.dir)*Math.PI*2*rollP
      const rollHop=isRoll&&!reduced?24*Math.sin(Math.PI*rollP):0
      const run=p.dash>0&&!a?1:(jump?.26:p.run)
      if (a && !reduced) {
        switch (a.name) {
          case 'crouchLight':
            crouch=Math.max(crouch,.78)+.25*strike; tilt=.08*strike; swing=.95*strike-.4*wind; break
          case 'crouchHeavy':
            crouch=Math.max(crouch,.72); tilt=.12*strike; open*=.8; break
          case 'airLight':
            tilt=-.2*wind+.32*strike; swing=1.18*strike-.5*wind-.4*hit; crouch*=.35; lift=.16; break
          case 'airHeavy':
            tilt=-.34*wind+.46*strike; swing=1.55*strike-.5*wind-.4*hit; crouch=.22+wind*.25; lift=.35*wind; open+=.35*strike; break
          case 'airRoll':
          case 'backFlip': {
            const tuck=Math.sin(Math.PI*rollP)
            crouch=.52+.32*tuck; lift=.2+.18*tuck; tilt=-.24*wind+.1*strike
            swing=1.0*strike-.3*wind; open=.09+.28*strike
            break
          }
          case 'slide':
            crouch=Math.max(crouch,1.1); lift=-.18; tilt=.06+wind*.02; swing=-.25*strike; open*=.55; break
          case 'upper': {
            const up=Math.sin(Math.PI*clamp(age/a.duration,0,1))
            lift=.36*up+.18*wind; tilt=-.22*wind+.16*strike; swing=1.5*strike-.45*wind
            open=.09+.46*strike; crouch*=.55; break
          }
          case 'dashAttack':
            tilt=-.18*wind+.32*strike; crouch=.26*wind+.5*strike; swing=1.35*strike-.4*wind; lift=.12; break
          case 'finisher':
            tilt=-.12*wind+.18*strike; swing=1.62*strike-.48*wind; crouch*=.8; break
          case 'shockwave':
          case 'megaWave':
            tilt=-.12*wind+.05*strike
            swing=(a.name==='megaWave'?-.42:-.35)*wind+(a.name==='megaWave'?.98:.85)*strike
            open=.15+.72*strike; crouch=.45*wind; lift=.16*wind; break
        }
      }
      const pose={time,x:p.x,y:-jump-(reduced?0:wind*(leap?75:stomp?42:0))-rollHop,dir:p.dir,phase:p.phase,
        run,crouch,lift,tilt,swing,open,
        blink:hit>.45||Math.abs(time+i*1.63+p.d.id*.38)%3.7<.09,
        attack:strike*force,hit,spin:spinVal,roll:rollAngle,brace:p.brace,guard:p.guard,
        kind:a?.kind,name:a?.name,skill:a?.name==='special',charge,landing,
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
      impacts:game.impacts.map(h=>({...h,dt:(ticks-h.tick)/60+after})),after,victor:game.winner,live:true,
      projectiles:game.projectiles.map(pr=>({x:pr.x,dir:pr.dir,age:pr.age,owner:pr.owner,big:!!pr.big}))}
  }
  return {create,frame,cooldown,roundSeconds,stages,series}
})()
