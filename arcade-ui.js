function connectedPads() {
  try {
    return Array.from(navigator.getGamepads?.() || []).filter(p=>p && p.connected!==false &&
      (p.mapping==='standard' || /xbox|xinput/i.test(p.id)))
  } catch { return [] }
}

const Arcade=(()=>{
  const root=$('#arcade'), levels=['简单','普通','挑战']
  const keys=[
    {KeyA:'left',KeyD:'right',KeyW:'jump',KeyS:'down',KeyJ:'light',KeyK:'heavy',KeyL:'special'},
    {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',ArrowDown:'down',
      Digit1:'light',Digit2:'heavy',Digit3:'special',Numpad1:'light',Numpad2:'heavy',Numpad3:'special'}
  ]
  const {stages}=DinoArcade
  const modes={solo:'人机对战',duo:'本地双人',challenge:'单人闯关'}
  let teams=[[0,2,4],[1,3,5]],hero=0,mode='solo',level=1,side,slot,offset,series
  let route,cleared=0
  const saves=new Map()
  let game,running=false,frameId,ready,clock,accumulator,slots=[],blocked=new Set()
  const held=new Set(),taps=new Set(),touches=new Map()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const label=i=>i===0?'1P':mode==='duo'?'2P':'电脑'
  const padGuide='摇杆 移动/下蹲/上跳/后拉格挡　X 轻击　Y 重击　B 专属技　LB 冲刺　A 跳　RT 格挡'

  function enter() {
    if (team.length) {
      hero=team[0]
      const roster=[...new Set([...team,0,1,2,3,4,5])]
      teams=[roster.slice(0,3),roster.slice(3,6)]
    }
    setup()
  }
  // 以选手和难度区分存档。禁用本地存储时仍能在当前页面继续。
  const saveKey=()=>'planetChallenge:'+hero+':'+level
  function loadRoute() {
    route=null
    cleared=0
    const key=saveKey()
    let saved=saves.get(key)
    if (!saves.has(key)) {
      try {saved=JSON.parse(localStorage.getItem(key))} catch {}
    }
    if (!saved || !Number.isInteger(saved.cleared) || saved.cleared<0 || saved.cleared>=stages ||
        !Array.isArray(saved.route) || saved.route.length!==stages || new Set(saved.route).size!==stages ||
        !saved.route.every(id=>Number.isInteger(id) && dinosaurs[id] && id!==hero)) return
    route=saved.route
    cleared=saved.cleared
  }
  function saveRoute() {
    const key=saveKey()
    const saved=cleared===stages?null:{route,cleared}
    saves.set(key,saved)
    try {
      if (saved) localStorage.setItem(key,JSON.stringify(saved))
      else localStorage.removeItem(key)
    } catch {}
  }
  function card(id,i,pos) {
    const d=dinosaurs[id]
    const title=mode==='challenge'?'挑战者':label(i)+' · 第 '+(pos+1)+' 局'
    return `<button class="contender side${i}" data-arc="choose" data-side="${i}" data-pos="${pos}">
      <img src="${d.image}" alt="">
      <div><strong>${title}</strong><h2>${d.name}</h2><small>专属技 · ${d.move}</small></div>
      <span>换角色</span></button>`
  }
  function setup() {
    leave()
    const challenge=mode==='challenge'
    if (challenge) loadRoute()
    const cards=challenge?card(hero,0,0)+`
      <div class="arcQuest">
        <strong>🏆 总冠军挑战</strong>
        <b>已击败 ${cleared} / ${stages}</b>
        <div class="arcProgress">${Array.from({length:stages},(_,i)=>'<i class="'+(i<cleared?'won':'')+'"></i>').join('')}</div>
        <small>${route?'第 '+(cleared+1)+' 关 · '+dinosaurs[route[cleared]].name:'单角色挑战 30 位不同对手'}</small>
      </div>`:
      teams[0].map((id,i)=>card(id,0,i)+card(teams[1][i],1,i)).join('')
    root.innerHTML=`<div class="arcSetup">
      <div class="heading">${icon('rays')}<h1>街机对战</h1>${icon('rays')}</div>
      <div class="arcModes">
        ${Object.entries(modes).map(([key,name])=>`<button data-arc="${key}" aria-pressed="${mode===key}">${name}</button>`).join('')}
      </div>
      <div class="arcRules">${challenge?'每关 3 分钟 · 体力回满 · 失败可重试':'每局 3 分钟 · 每队 3 名角色依次上场 · 三局两胜'}</div>
      <div class="arcPair ${challenge?'questPair':''}">${cards}${challenge?'':'<b class="arcVs">VS</b>'}</div>
      <div class="arcActions">
        <button data-arc="shuffle">${icon('shuffle')}随机</button>
        ${mode!=='duo'?'<button data-arc="level">难度 · '+levels[level]+'</button>':''}
        <button data-arc="begin" class="button orange">${icon('play')}${challenge?(cleared?'继续第 '+(cleared+1)+' 关':'开始闯关'):'开始对战'}</button>
      </div>
      <div class="arcGuide">
        <div><b>手柄</b>${padGuide}</div>
        <div><b>键盘</b>1P　A / D 移动　W 跳跃　S 蹲下　J / K / L 轻击、重击、专属技　（身后方向 = 格挡）</div>
        ${mode!=='duo'?'':'<div><b>键盘</b>2P　← / → 移动　↑ 跳跃　↓ 蹲下　1 / 2 / 3 轻击、重击、专属技　（身后方向 = 格挡）</div>'}
        <div><b>连招</b>↓→ + X / Y 冲击波　·　↓→ + B 强化冲击波　·　连按 X 三连击　·　蹲下 X / Y 下段攻击　·　蹲下 B 上挑　·　蹲下 LB / 双击前 滑铲</div>
        <div><b>空中</b>X 轻击　·　Y 飞击　·　前推 + Y 翻滚　·　后拉 + Y 后空翻　·　冲刺中 X / Y 冲刺攻击</div>
        <small>${challenge?'同一角色和难度可继续闯关。':'选择队内已有角色可交换出场顺序。'}　快速前推两次或 LB 冲刺　菜单键或 Esc 暂停</small>
      </div></div>`
  }
  const pageSize=12
  const selected=()=>mode==='challenge'?hero:teams[side][slot]
  function picker(i,pos) {
    side=i
    slot=pos
    offset=Math.floor(selected()/pageSize)*pageSize
    dialog(`<h2 id="dialogTitle">${mode==='challenge'?'选择闯关角色':label(i)+' · 第 '+(pos+1)+' 局选角'}</h2>
      <div class="arcGrid"></div>
      <div class="arcPager"><button data-arc="prev">LB 上一页</button><span></span>
      <button data-arc="next">下一页 RB</button></div>`,'arcPicker')
    flip(0)
  }
  function flip(direction) {
    const n=Math.ceil(dinosaurs.length/pageSize)
    offset=((offset/pageSize+direction+n)%n)*pageSize
    $('.arcGrid').innerHTML=dinosaurs.slice(offset,offset+pageSize).map(d=>
      `<button data-arc="select" data-index="${d.id}" aria-pressed="${selected()===d.id}">
        <img src="${d.image}" alt="">${d.name}</button>`).join('')
    $('.arcPager span').textContent=(offset/pageSize+1)+' / '+n
  }
  function begin() {
    if (mode==='challenge') {
      loadRoute()
      route??=shuffle(dinosaurs.filter(d=>d.id!==hero)).slice(0,stages).map(d=>d.id)
      saveRoute()
      series=DinoArcade.series([[hero],route],cleared)
    } else series=DinoArcade.series(teams)
    slots=[]
    start()
  }
  function heading() {
    if (mode==='challenge') return '第 '+Math.min(series.index+1,stages)+' / '+stages+' 关'
    return (series.complete?'总比分':'第 '+(series.index+1)+' 局')+'　1P '+series.wins.join(' : ')+' '+label(1)
  }
  function start() {
    stop()
    const pair=series.pair
    game=DinoArcade.create(pair.map(id=>dinosaurs[id]),level)
    ready=120
    root.innerHTML=`<div class="arcMatch">
      <div class="arcTop"><button data-arc="back">${icon('back')}选角</button>
        <b>${heading()}</b>
        <button data-arc="pause"><span class="pauseIcon"></span>暂停</button></div>
      <div class="arcStage">
        <canvas width="1440" height="720" aria-label="街机对战"></canvas>
        <div class="arcHUD">${pair.map((id,i)=>`<div class="arcLife side${i}">
          <div><b>${label(i)} · ${dinosaurs[id].name}</b><strong>100</strong></div>
          <div class="hpTrack"><i></i></div><div class="skillTrack"><i></i></div>
          <span>${dinosaurs[id].move}</span></div>`).join('<b class="arcTime"></b>')}</div>
        <strong class="arcCall"></strong>
        <div class="arcOverlay" hidden></div>
      </div>
      <div class="arcTouch">${[['left','◀'],['right','▶'],['down','蹲'],['jump','跳'],['guard','防'],['dash','冲'],['light','轻'],['heavy','重'],['special','技']].map(([act,text])=>`<button data-hold="${act}">${text}</button>`).join('')}</div>
      <div class="arcFoot"></div>
    </div>`
    window.scrollTo(0,0)
    render()
    resume()
  }
  function render(after=0) {
    const live=DinoArcade.frame(game,reduced.matches,after,ready)
    DinoBattle.draw(root.querySelector('canvas'),valley,game.scene,live.poses[0].time,reduced.matches,live)
    const time=$('.arcTime'), count=Math.ceil(game.remaining/60)
    const display=Math.floor(count/60)+':'+String(count%60).padStart(2,'0')
    if (time.textContent!==display) time.textContent=display
    const call=$('.arcCall')
    const text=ready>0?Math.ceil(ready/60):game.ticks<30 && game.winner===null?'开战！':''
    if (call.textContent!==String(text)) {
      call.textContent=text
      if (text && !reduced.matches) call.animate([
        {transform:'translateX(-50%) scale(1.45)',opacity:0},
        {transform:'translateX(-50%) scale(.91)',opacity:1,offset:.62},
        {transform:'translateX(-50%) scale(1)',opacity:1}
      ],{duration:245,easing:'ease-out'})
    }
    root.querySelectorAll('.arcLife').forEach((bar,i)=>{
      const p=game.players[i]
      if (+bar.querySelector('strong').textContent!==p.hp) {
        bar.querySelector('strong').textContent=p.hp
        bar.querySelector('.hpTrack').style.setProperty('--hp',p.hp+'%')
        bar.classList.toggle('danger',p.hp<=25)
      }
      const fill=bar.querySelector('.skillTrack i'),badge=bar.querySelector('span')
      const width=(1-p.cool/DinoArcade.cooldown)*100+'%'
      const casting=p.attack?.name==='special' && !after
      const status=casting?p.d.move+'！':p.cool?'冷却 '+Math.ceil(p.cool/60)+' 秒':p.d.move+' · 就绪'
      badge.classList.toggle('casting',casting)
      if (fill.style.width!==width) fill.style.width=width
      if (badge.textContent!==status) badge.textContent=status
    })
  }
  function stop() {
    running=false
    cancelAnimationFrame(frameId)
    held.clear()
    taps.clear()
    touches.clear()
  }
  function leave() {
    stop()
    game=series=null
    root.replaceChildren()
  }
  function overlay(title,caption,action='resume',button='继续比赛') {
    stop()
    const el=$('.arcOverlay')
    el.classList.toggle('ended',action!=='resume')
    el.hidden=false
    const back=action==='resume'?'重新选角':'返回'
    el.innerHTML=`<div><h2>${title}</h2><p>${caption}</p>
      <button data-arc="back">${back}</button>
      <button class="button orange" data-arc="${action}">${button}</button></div>`
    $('.arcTop [data-arc="pause"]').disabled=true
    el.querySelector('.button').focus({preventScroll:true})
  }
  function pause(reason='按菜单键或 Esc 继续') {
    if (running) overlay('比赛暂停',reason)
  }
  function resume() {
    if (!game || game.winner!==null || popup.open || running) return
    $('.arcOverlay').hidden=true
    $('.arcTop [data-arc="pause"]').disabled=false
    document.activeElement?.blur()
    running=true
    clock=performance.now()
    accumulator=0
    blocked=new Set(connectedPads().map(p=>p.index))
    frameId=requestAnimationFrame(tick)
  }
  function showGuide() {
    const foot=$('.arcFoot')
    const one=slots[0]!=null?'手柄 · '+padGuide:'1P　A / D 移动　W 跳　S 蹲　J / K / L 轻击、重击、专属技'
    const two=mode!=='duo'||slots[1]!=null?'':'　·　2P　方向键 + 1 / 2 / 3'
    const guide=one+two+'　·　↓→+X/Y 冲击波　·　菜单键 / Esc 暂停'
    if (foot.textContent!==guide) foot.textContent=guide
  }
  function finish() {
    const i=game.winner
    const round=series.index+1
    const reason=game.remaining?'体力耗尽':'时间到'
    series.record(i)
    if (mode==='challenge') {
      cleared=series.index
      saveRoute()
      if (series.complete) {
        $('.arcTop b').textContent='30 / 30 关全部通过'
        overlay('🏆 '+dinosaurs[hero].name+' · 总冠军！','击败 30 位对手，闯关成功！','begin','重新闯关')
      } else if (i===0) {
        overlay('第 '+round+' 关通过！','已击败 '+cleared+' / '+stages+'　下一位 · '+dinosaurs[route[cleared]].name,'advance','下一关')
      } else {
        overlay(i===-1?'平局！':'第 '+round+' 关挑战失败',reason+' · 已击败 '+cleared+' / '+stages,'advance','重试本关')
      }
    } else {
      const score=series.wins.join(' : ')
      $('.arcTop b').textContent=(series.complete?'总比分':'第 '+round+' 局')+'　1P '+score+' '+label(1)
      if (series.complete) {
        overlay('🏆 '+label(i)+' 赢得比赛！',reason+' · 最终比分 '+score,'begin','再来一场')
      } else {
        const next=series.pair.map(id=>dinosaurs[id].name).join(' vs ')
        overlay(i===-1?'平局！':label(i)+' 赢下第 '+round+' 局',reason+' · '+next,'advance',i===-1?'本局重赛':'下一局')
      }
    }
    if (i===0 || (mode==='duo' && i===1)) sparks(root,series.complete?90:26,true)
    tone(660,.3)
    // Finish the last reaction without stepping combat, the timer or the AI.
    if (reduced.matches) return
    const end=performance.now()
    function celebrate(now) {
      const elapsed=Math.max(0,(now-end)/1000)
      render(elapsed)
      if(elapsed<1.45) frameId=requestAnimationFrame(celebrate)
    }
    frameId=requestAnimationFrame(celebrate)
  }
  function readInputs() {
    const inputs=[{},{}], pads=connectedPads()
    for (const code of [...held,...taps]) keys.forEach((map,i)=>{
      if (map[code]) inputs[i][map[code]]=true
    })
    // 键盘同样以身后方向为格挡（与手柄摇杆后拉一致）
    if (inputs[0].left) inputs[0].guard=true
    if (inputs[1].right) inputs[1].guard=true
    for (const action of touches.values()) inputs[0][action]=true
    // 手柄固定分配给同一侧，掉线时暂停，避免另一名玩家突然换边。
    for (let i=0;i<(mode==='duo'?2:1);i++) {
      if (slots[i]!=null && !pads.some(p=>p.index===slots[i])) {
        slots[i]=null
        pause(label(i)+' 手柄已断开，可重连或改用键盘')
        return inputs
      }
      const pad=slots[i]!=null?pads.find(p=>p.index===slots[i]):pads.find(p=>!slots.includes(p.index))
      if (!pad) continue
      slots[i]=pad.index
      if (blocked.has(pad.index)) {
        if (pad.buttons.some(b=>b.pressed)) continue
        blocked.delete(pad.index)
      }
      const on=n=>pad.buttons[n]?.pressed
      if (on(9)) {pause();return inputs}
      const input=inputs[i]
      const back=i?pad.axes[0]>.32:pad.axes[0]<-.32
      input.left ||= on(14)||pad.axes[0]<-.32
      input.right ||= on(15)||pad.axes[0]>.32
      input.jump ||= on(0)||on(12)||pad.axes[1]<-.65
      input.down ||= on(13)||pad.axes[1]>.65
      input.guard ||= on(7)||back
      input.dash ||= on(4)
      input.light ||= on(2)
      input.heavy ||= on(3)
      input.special ||= on(1)
    }
    showGuide()
    return inputs
  }
  function tick(now) {
    if (!running) return
    const inputs=readInputs()
    if (!running) return
    accumulator+=Math.max(0,Math.min(100,now-clock))
    clock=now
    while (accumulator>=1000/60) {
      accumulator-=1000/60
      if (ready>0) {ready--; continue}
      game.step(inputs[0],mode==='duo'?inputs[1]:undefined)
      taps.clear()
      if (sound && audioCtx) for (const kind of game.events) DinoAudio.playEffect(audioCtx,kind)
      if (game.winner!==null) {
        render()
        finish()
        return
      }
    }
    render()
    frameId=requestAnimationFrame(tick)
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-arc]')
    if (!btn || page!=='arcade') return
    tone(480,.06)
    switch(btn.dataset.arc) {
      case 'solo':case 'duo':case 'challenge':mode=btn.dataset.arc;setup();break
      case 'level':level=(level+1)%levels.length;setup();break
      case 'shuffle': {
        const ids=shuffle(dinosaurs).slice(0,6).map(d=>d.id)
        if (mode==='challenge') hero=ids[0]
        else teams=[ids.slice(0,3),ids.slice(3)]
        setup()
        break
      }
      case 'choose':picker(+btn.dataset.side,+btn.dataset.pos);break
      case 'prev':flip(-1);break
      case 'next':flip(1);break
      case 'select': {
        const id=+btn.dataset.index
        if (mode==='challenge') hero=id
        else {
          const lineup=teams[side],old=lineup.indexOf(id)
          if (old!==-1) lineup[old]=lineup[slot]
          lineup[slot]=id
        }
        popup.close()
        setup()
        break
      }
      case 'begin':begin();break
      case 'advance':start();break
      case 'back':setup();break
      case 'pause':pause();break
      case 'resume':resume();break
    }
  })
  window.addEventListener('keydown',e=>{
    if (!game || popup.open || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.code==='Escape' || e.code==='KeyP') {
      if (!e.repeat) running?pause():resume()
      e.preventDefault()
    } else if (running && keys.some(map=>map[e.code])) {
      e.preventDefault()
      held.add(e.code)
      if (!e.repeat && !ready) taps.add(e.code)
    }
  })
  window.addEventListener('keyup',e=>held.delete(e.code))
  window.addEventListener('blur',()=>pause())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  root.addEventListener('pointerdown',e=>{
    const btn=e.target.closest('[data-hold]')
    if (!running || !btn) return
    e.preventDefault()
    btn.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,btn.dataset.hold)
  })
  root.addEventListener('lostpointercapture',e=>touches.delete(e.pointerId))
  return {enter,leave,pause,flip,get running(){return running}}
})()
