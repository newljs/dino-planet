const $ = selector => document.querySelector(selector)
const icons = {
  pad:'<path d="M8 5h8q4 0 5 6l1 6q0 5-6-1H8q-6 6-6 1l1-6q1-6 5-6Z"/><path d="M6 10.5h4M8 8.5v4M15 11.5h.1M18 9h.1"/>',
  book:'<path d="M12 6C8 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 2v14"/>',
  swords:'<path d="M3 3l4 1 12 12-3 3L4 7zM14 20l6-6m-2 4 4 4M14.5 8 18 4l4-1-1 4-4 4M9 14l-4 3 2 2 4-3M4 14l6 6m-4-2-4 4"/>',
  star:'<path d="M11 3q1-2 2 0l2.4 5.1 5.6.8q2 .3.6 1.8l-4.1 4 1 5.6q.3 2-1.6 1L12 18.6l-5 2.7q-1.9 1-1.5-1l1-5.6-4.1-4Q1 9.2 3 8.9l5.6-.8Z"/>',
  sound:'<path d="M11 4 6 8H3v8h3l5 4z" fill="currentColor"/><path d="M15 8q4 4 0 8m3-12q7 8 0 16"/>',
  mute:'<path d="M11 4 6 8H3v8h3l5 4z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9c0-4 6-4 6-.5 0 2.5-3.2 2.1-3.2 5M12 17v.1"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
  plus:'<path stroke-width="3" d="M5 12h14M12 5v14"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2.5 0 4.5-3.3M14 9q2-3 4-3h3m-3-3 3 3-3 3"/>',
  play:'<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',
  rays:'<path stroke="none" fill="currentColor" d="M20 10Q16-1 11 1Q6 6 20 10M17 14Q3 7 2 13Q2 20 17 14M18 18Q6 18 8 23Q12 26 18 18"/>',
  grid:'<g fill="currentColor" stroke="none">'+[2,13].flatMap(x=>[2,13].map(y=>'<rect width="9" height="9" rx="2.5" x="'+x+'" y="'+y+'"/>')).join('')+'</g>',
  leaf:'<path stroke="none" fill="currentColor" d="M3 19C-2 4 15 7 21 2c3 15-5 21-15 18l11-12L3 21Z"/>',
  meat:'<path fill="currentColor" stroke="none" d="M8 15C2 5 15-2 21 5c6 7-3 16-10 12l-4 4C6 24 3 23 3 21c-3 0-3-4 0-4zm3-5q1-4 5-4c2 0 2-2 0-2q-5 0-7 5c0 2 2 2 2 1"/>',
  paw:'<g stroke="none" fill="currentColor"><ellipse cx="12" cy="6" rx="3" ry="5"/><ellipse cx="4" cy="10" rx="2.6" ry="4.3" transform="rotate(-26 4 10)"/><ellipse cx="20" cy="10" rx="2.6" ry="4.3" transform="rotate(26 20 10)"/><path d="M5 18Q12 5 19 18Q21 24 12 21Q3 24 5 18"/></g>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
  next:'<path d="M5 5l7 7-7 7m8-14 7 7-7 7"/>',
  back:'<path d="m11 5-7 7 7 7M4 12h16"/>'
}
function icon(name) {
  return '<svg aria-hidden="true" class="icon '+name+'" viewBox="0 0 24 24" stroke-width="2.3" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[name]+'</svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const groups=['全部角色','恐龙','翼龙','海生爬行动物']
let group=0
const eras = ['全部','三叠纪','侏罗纪','白垩纪']
const album = $('#album'), bench = $('#bench'), arena = $('#arena'), popup = $('#popup')
let page='home', era=0, team=[], previous='home', lastY=0
let favorites=new Set(), sound=true, audioCtx, toastTimer
try {
  favorites = new Set(JSON.parse(localStorage.getItem('planetStars')||'[]').filter(n=>dinosaurs[n]))
  sound = localStorage.getItem('planetSound')!=='off'
} catch {}
function save() {
  try {
    localStorage.setItem('planetStars',JSON.stringify([...favorites]))
    localStorage.setItem('planetSound',sound?'on':'off')
  } catch {}
}
function tone(freq=520,duration=.1,delay=0,end=freq*1.15) {
  if (!sound || !window.AudioContext) return
  try {
    audioCtx ??= new AudioContext()
    if (audioCtx.state==='suspended') audioCtx.resume()
    const o=audioCtx.createOscillator(), g=audioCtx.createGain(), t=audioCtx.currentTime+delay
    o.type='sine'
    o.frequency.setValueAtTime(freq,t)
    o.frequency.exponentialRampToValueAtTime(end,t+duration)
    g.gain.setValueAtTime(.0001,t)
    g.gain.exponentialRampToValueAtTime(.11,t+.012)
    g.gain.exponentialRampToValueAtTime(.0001,t+duration)
    o.connect(g).connect(audioCtx.destination)
    o.start(t)
    o.stop(t+duration)
  } catch {}
}
function updateSound() {
  const b=$('#sound')
  b.innerHTML=icon(sound?'sound':'mute')
  b.title=sound?'关闭音效':'开启音效'
  b.setAttribute('aria-label',b.title)
  const control=$('.arenaSound')
  if(control){
    control.innerHTML=b.innerHTML
    control.setAttribute('aria-label',b.title)
  }
}
function toast(message) {
  const t=$('#toast')
  t.textContent=message
  t.className='show'
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>t.className='',2100)
}
function star(d) {
  const on=favorites.has(d.id)
  return `<button class="favorite ${on?'lit':''}" data-go="star" data-id="${d.id}" aria-pressed="${on}" aria-label="${on?'取消收藏':'收藏'}${d.name}">${icon('star')}</button>`
}
function badges(d) {
  const type={肉:'meat',植:'leaf',杂:'paw'}[d.food]
  return `<div class="badges"><span class="e${eras.indexOf(d.era)}">${d.era}</span><span class="${type}">${icon(type)}${d.food}食性</span></div>`
}
function add(d,full=false) {
  const yes=team.includes(d.id), title=yes?'移出对战':'加入对战'
  return `<button data-go="add" data-id="${d.id}" aria-label="${d.name}${title}" aria-pressed="${yes}" title="${title}" class="add ${yes?'chosen':''} ${full?'button':''}">${icon(yes?'check':'plus')}${full?title:''}</button>`
}
function renderCards() {
  const q=$('#query').value.trim().toLowerCase()
  const visible=dinosaurs.filter(d=>(page!=='fav'||favorites.has(d.id))&&(!group||d.group===groups[group])&&(!era||d.era===eras[era])&&
    [d.name,d.latin,d.alias,d.group,d.move,d.region,d.period,d.food+'食性'].join(' ').toLowerCase().includes(q))
  $('#groups').innerHTML=groups.map((g,i)=>{
    const count=dinosaurs.filter(d=>(!i||d.group===g)&&(!era||d.era===eras[era])&&(page!=='fav'||favorites.has(d.id))).length
    return `<button data-go="group" data-id="${i}" aria-pressed="${group===i}">${g} <b>${count}</b></button>`
  }).join('')+(q?`<span>找到 ${visible.length} 个角色</span>`:'')
  const empty=page==='fav'&&!favorites.size
  $('#cards').innerHTML=visible.map(d=>`
    <article class="card${(d.id>=19&&d.id<=26||d.id>=36&&d.id<45)?' compact':''}">
      <button data-go="info" data-id="${d.id}" class="open" aria-label="查看${d.name}"><img src="${d.image}" alt="" ${d.id>11?'loading="lazy"':''}>
        <div class="caption"><h2>${d.name}</h2>${badges(d)}</div>
      </button>
      ${star(d)}${add(d)}
    </article>`).join('')||`
    <div class="empty panel"><img src="assets/logo.svg" alt=""><h2>${empty?'还没有收藏角色哦':'没有找到匹配的角色'}</h2>
    <p>${empty?'点亮卡片上的小星星，就能在这里找到它。':'换个名字或时期再试试吧！'}</p>
    <button class="button" data-go="${empty?'home':'reset'}">${empty?'去看图鉴':'重置筛选'}</button></div>`
}
function filters() {
  $('#eras').innerHTML=eras.map((e,i)=>`<button class="e${i}" data-go="era" data-id="${i}" aria-pressed="${era===i}">${i?'<b></b>':icon('grid')}${e}</button>`).join('')
  renderCards()
  const timeline=['','约 2.52 亿至 2.01 亿年前，最早的恐龙出现了。','约 2.01 亿至 1.45 亿年前，巨大的长颈恐龙漫步在陆地上。','约 1.45 亿至 6600 万年前，开花植物逐渐繁盛。']
  $('#timeline').textContent=timeline[era]
  $('#timeline').hidden=!era
}
$('#query').oninput=renderCards
function chips() {
  return team.map(id=>`<button data-go="add" data-id="${id}" class="chip" title="移出${dinosaurs[id].name}" aria-label="移出${dinosaurs[id].name}"><img loading="lazy" src="${dinosaurs[id].image}" alt=""><span>${icon('close')}</span></button>`).join('')
}
function renderBench() {
  bench.innerHTML=`<button class="lineup" data-go="battle">${icon('swords')}<span>对战阵容</span><b>${team.length}</b></button>
  <div class="slots">${chips()}${Array.from({length:Math.max(1,4-team.length)},()=>'<button class="slot" data-go="pick" aria-label="选择角色">'+icon('plus')+'</button>').join('')}</div>
  <button class="random" data-go="random" aria-label="随机选两只">${icon('shuffle')}<span>随机选择</span></button>
  <button class="button orange" data-go="start">${icon('play')}开始对战</button>`
  const slots=$('.slots')
  if (team.length>3) slots.scrollLeft=slots.scrollWidth
}
function dialog(html,cls='') {
  popup.className=cls
  popup.innerHTML='<button class="close" aria-label="关闭" data-go="close">'+icon('close')+'</button>'+html
  if (!popup.open) popup.showModal()
  popup.scrollTop=0
}
const narrator=window.speechSynthesis
let localVoice, speech
function voiceList() {
  localVoice=narrator?.getVoices().find(v=>v.localService&&/^zh[-_](CN|Hans)/i.test(v.lang))
  if ($('#listen')) $('#listen').hidden=!localVoice
}
voiceList()
narrator?.addEventListener('voiceschanged',voiceList)
function stopSpeech() {
  if(!speech) return
  speech=null
  narrator.cancel()
  if ($('#listen')) $('#listen').innerHTML=icon('sound')+'听一听'
}
popup.addEventListener('close',stopSpeech)
window.addEventListener('pagehide',stopSpeech)
function readCard(d) {
  if (speech) return stopSpeech()
  const msg=new SpeechSynthesisUtterance(d.name+'，生活在'+d.period+(d.length==='-'?'。':'，'+(d.group==='翼龙'?'翼展':'体长')+'约'+d.length+'米。')+d.fact)
  msg.voice=localVoice
  msg.lang='zh-CN'
  msg.rate=.9
  const btn=$('#listen')
  btn.innerHTML=icon('mute')+'停止'
  speech=msg
  msg.onend=msg.onerror=()=> {
    if (speech!==msg) return
    speech=null
    btn.innerHTML=icon('sound')+'听一听'
  }
  narrator.speak(msg)
}
function info(d) {
  dialog(`<div class="hero"><img src="${d.image}" alt="${d.name}">${star(d)}</div>
    <div class="info"><h2 id="dialogTitle">${d.name} <small>${d.group} · ${d.latin}</small></h2>
    <div class="readRow">${badges(d)}<button id="listen" data-go="listen" data-id="${d.id}" ${localVoice?'':'hidden'}>${icon('sound')}听一听</button></div>
    <div class="facts"><span>生活时期<b>${d.period}</b></span>${d.length==='-'&&d.year?`<span>命名年份<b>${d.year} 年</b></span>`:`<span>${d.group==='翼龙'?'翼展':'体长'}<b>${d.length==='-'?'待考':'约 '+d.length+' 米'}</b></span>`}<span>化石发现地<b>${d.region}</b></span></div>
    <p>${d.fact}</p>
    <div class="stats">${['力量','防御','速度'].map((s,i)=>{
      const n=[d.power,d.defense,d.speed][i]
      return `<div>${s} <strong>${n}</strong><div class="bar"><div style="width:${n}%"></div></div></div>`
    }).join('')}</div>
    <small>对战属性为游戏设定 · 专属招式「${d.move}」</small>${add(d,true)}
    <div class="padDetail">A 确认　B 返回　X 阵容　Y 收藏</div></div>`,'detail')
}
function help() {
  if(page==='arcade') Arcade.pause()
  if(playback&&!paused){
    const active=playback
    pauseMatch(true)
    popup.addEventListener('close',()=>{if(playback===active)pauseMatch(false)},{once:true})
  }
  dialog(`<h2 id="dialogTitle">怎么玩？</h2>
  <h3>街机对战</h3>
  <p>人机对战和本地双人均为三局两胜。双方各选 3 名角色，按顺序每局换人。选中本队已有的角色可交换顺序。平局由原选手重赛。</p>
  <p>单人闯关只选一名角色，击败 30 个不同对手就能成为总冠军。每关恢复体力，失败可以重试。使用同一浏览器、角色和难度可继续闯关。</p>
  <p>每局限时 3 分钟，先将对方体力降到 0 就获胜，时间到则比较剩余体力。靠近对方再出招，跳起可以躲避，格挡能减少伤害。金色能量条充满后可以发动专属技。</p>
  <p>手柄：左摇杆向前推移动、向后拉格挡并后退、向下蹲、向上跳；A 跳跃，RT 格挡，LB 冲刺，X 轻击，Y 重击，B 专属技，菜单键暂停。键盘 1P：A / D 移动、W 跳跃、S 蹲下、J / K / L 轻击 / 重击 / 专属技；2P：方向键与 1 / 2 / 3；按住身后方向格挡，快速前推两次冲刺。</p>
  <p>招式：蹲下按 X / Y 出下段攻击（蹲下可躲开站立轻击）；蹲下按 B 是上挑，把对手击飞浮空；蹲下时按 LB 或双击前方向是滑铲（贴地突进、可滑过站立轻击）。空中按 X 为空中轻击，按 Y 为跳起飞击（俯冲）；空中按住前进方向 + Y 为空中翻滚（两段判定前滚翻），按住后方向 + Y 为后空翻（向后翻退并踢击）。冲刺中按 X / Y 是冲刺攻击；连按 X 可打出三连击；先按 ↓ 再按 →（朝对手方向）后按 X / Y 放出贴地冲击波（跳起可躲），若最后按 B 则放出更大的强化冲击波。</p>
  <p>B 键在对局中只发专属技，比赛结束后也不会触发返回；结算弹窗用方向键选中「返回」按钮后按 A 确认才返回选角。双人时第二支手柄控制 2P。</p>
  <h3>Xbox 手柄 · 图鉴和自动对战</h3>
  <p>按手柄按键唤醒，十字键或左摇杆移动，A 确认，B 返回，视图键打开或关闭帮助。用右摇杆滚动说明和战报。</p>
  <p>在图鉴和阵容页，LB / RB 切换页面，LT / RT 快速翻行。选中卡片后，X 加入或移出阵容，Y 收藏或取消收藏。选好至少两只，按菜单键（☰）开赛。</p>
  <p>比赛自动进行。菜单键暂停或继续，X 切换速度，Y 跳到下一场或查看最终结果，B 返回阵容。</p>
  <h3>认识恐龙</h3><p>这里有 ${dinosaurs.length} 个角色。翼龙和海生爬行动物各有自己的分类。按时期、类群筛选，或者搜索中文名、英文名和发现地。点卡片看知识，点星星收藏。</p>
  <h3>选择选手</h3><p>点卡片的 ＋ 加入阵容，选两只或更多就能开赛。点头像可以移出选手，也可以随机选择两只。</p>
  <h3>谁会夺冠？</h3><p>两只直接对决，多只随机配对，单场胜者晋级。首轮可能有选手直接晋级。每场双方都有 100 点体力，先耗尽的一方下场休息。</p>
  <p>力量影响招式威力，防御能减少体力损失，速度提升先手和强击机会。运气也很重要哦！</p>
  <small>插画是艺术想象，体长和翼展为估计值，部分食性仍有争议。跨年代比赛与数值均为游戏设定。</small>
  <div class="sources">资料参考　<a href="https://www.nhm.ac.uk/discover/dino-directory.html" target="_blank" rel="noopener noreferrer">伦敦自然史博物馆</a> · <a href="https://group.sstm.org.cn/article/46575926/32" target="_blank" rel="noopener noreferrer">上海科技馆</a> · <a href="https://zenodo.org/records/11473313" target="_blank" rel="noopener noreferrer">World Dinosaur Dataset（Rodriguez、Casanovas，CC BY 4.0，节选修订）</a> · <a href="https://zh.wikipedia.org/wiki/恐龙列表" target="_blank" rel="noopener noreferrer">维基百科贡献者（CC BY-SA 4.0，分类资料整理）</a></div>`,'helpPanel')
}
function navigate(dest,returning=false) {
  if (page==='arcade') Arcade.leave()
  popup.close()
  stopMatch()
  if (dest==='battle' && page!=='battle') {
    previous=page==='arcade'?'home':page
    lastY=page==='arcade'?0:scrollY
  }
  page=dest
  album.hidden=bench.hidden=page==='battle'||page==='arcade'
  arena.hidden=page!=='battle'
  $('#arcade').hidden=page!=='arcade'
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.go===dest?'page':'false'))
  if (page==='arcade') Arcade.enter()
  else if (page==='battle') lobby()
  else {
    if (!returning) {
      group=era=0
      $('#query').value=''
    }
    $('h1').textContent=dest==='fav'?'我的收藏':'恐龙图鉴'
    filters()
    renderBench()
  }
  window.scrollTo(0,returning?lastY:0)
}
function lobby() {
  arena.innerHTML=`<div class="heading">${icon('rays')}<h1>恐龙对战</h1>${icon('rays')}</div>
    <div class="panel lobby"><h2>对战阵容 · ${team.length} 只</h2>
    <p>${team.length<2?'选两名选手来一场对决，选更多就能参加淘汰赛！':team.length===2?'一对一对决，谁会获胜？':'随机抽签，两两对战，胜者晋级，共 '+(team.length-1)+' 场。'}</p>
    <div class="roster">${team.map(id=>`<button data-go="add" data-id="${id}" aria-label="移出${dinosaurs[id].name}"><img loading="lazy" src="${dinosaurs[id].image}" alt="">${dinosaurs[id].name}<span>${icon('close')}</span></button>`).join('')}
    ${team.length===dinosaurs.length?'':'<button data-go="pick" class="pick">'+icon('plus')+'选择角色</button>'}</div>
    <div class="controls"><button data-go="random">${icon('shuffle')}随机选择</button>
    ${team.length===dinosaurs.length?'':'<button data-go="all">'+icon('grid')+'全员参赛</button>'}
    ${team.length?'<button data-go="clear">'+icon('trash')+'清空</button>':''}
    <button class="button orange" data-go="start">${icon('play')}开始对战</button></div>
    <small>比赛采用游戏属性和随机机会，结果仅供娱乐。</small></div>`
}
let matches=[], current=0, paused=false, speed=1, playback
const valley=new Image()
valley.src='assets/valley.webp'
function start(replay=false) {
  if (team.length<2) {
    if(page==='battle') navigate('home')
    toast(team.length?'再选一名选手就可以开赛啦！':document.body.classList.contains('pad')?'选中卡片，按 X 加入至少两名选手':'点卡片上的 ＋ 选择至少两名选手')
    return
  }
  if (!replay) matches=tournament(team.map(id=>dinosaurs[id]))
  navigate('battle')
  current=0
  showMatch()
}
function stopMatch(){
  if(!playback)return
  playback.track.stop()
  cancelAnimationFrame(playback.frame)
  playback=null
  paused=false
}
function syncSound(){
  if(!playback)return
  if(!sound||paused||document.hidden)playback.track.stop()
  else playback.track.play(audioCtx,playback.time,speed)
}
function pauseMatch(value){
  if(!playback)return
  paused=value
  $('.fight').classList.toggle('paused',paused)
  $('.controls [data-go="pause"]').innerHTML=paused?icon('play')+'继续':'<span class="pauseIcon"></span>暂停'
  playback.last=performance.now()
  syncSound()
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&playback&&!paused)pauseMatch(true)
})
function showMatch() {
  stopMatch()
  const match=matches[current],final=current===matches.length-1
  const scene=DinoBattle.sceneFor(match)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  arena.innerHTML=`<div class="fight">
    <div class="battleTop"><button data-go="battle">${icon('back')}阵容</button>
    <div class="boutTitle"><b>${final?'冠军对决':'晋级对决'}</b><span>第 ${current+1} / ${matches.length} 场</span></div>
    <button data-go="speed">${speed}× 速度</button></div>
    <div class="stage">
      <div class="scoreboard">${match.pair.map((d,i)=>`<div class="fighter" id="player${i}">
        <img class="avatar" src="${d.image}" alt="">
        <div class="meter"><div><h2>${d.name}</h2><b>100</b></div>
          <div class="energy" role="meter" aria-label="${d.name}体力" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i></i></div>
        </div></div>`).join('<strong>VS</strong>')}</div>
      <canvas width="1680" height="840" aria-label="${match.pair[0].name}和${match.pair[1].name}在火山谷对战"></canvas>
      <div class="announcement"></div>
      <div class="call" aria-live="polite">选手就位，准备开始！</div>
      <button data-go="resume" class="resume">${icon('play')}继续比赛</button>
    </div>
    <div class="controls"><button data-go="pause"><span class="pauseIcon"></span>暂停</button>${final?'':'<button data-go="next">下一场</button>'}
    <button data-go="finish">查看结果 ${icon('next')}</button>
    <button data-go="sound" class="arenaSound" aria-label="${sound?'关闭音效':'开启音效'}">${icon(sound?'sound':'mute')}</button></div>
    </div>`
  const canvas=$('.stage canvas'),call=$('.call'),banner=$('.announcement')
  const life=[...document.querySelectorAll('.energy')]
  const clock=playback={last:performance.now(),time:0,track:DinoAudio.track(scene),frame:0}
  const label=(el,str)=>{if(el.textContent!==str)el.textContent=str}
  function paint(){
    const time=clock.time
    const {hp,turn,round,dt}=DinoBattle.draw(canvas,valley,scene,time,reduced)
    life.forEach((bar,i)=>{
      if(Number(bar.getAttribute('aria-valuenow'))===hp[i])return
      bar.setAttribute('aria-valuenow',hp[i])
      bar.style.setProperty('--hp',hp[i]+'%')
      bar.classList.toggle('danger',hp[i]<30)
      bar.parentElement.querySelector('b').textContent=hp[i]
    })
    label(banner,time>1.32&&time<2.05?'开战！':turn&&dt>=0&&dt<.59?turn.effect:'')
    const done=time>=scene.end
    const status=done?match.winner.name+(final?' 夺冠啦！':' 晋级啦！'):turn?
      '第 '+(round+1)+' 回合　'+match.pair[turn.attacker].name+' · '+turn.label:'选手就位，准备开始！'
    label(call,status)
    call.classList.toggle('right',turn?.attacker===1)
    call.classList.toggle('celebrate',done)
  }
  function tick(){
    if(playback!==clock)return
    const now=performance.now()
    if(!paused&&!document.hidden){
      clock.time+=(now-clock.last)*.001*speed
      if(clock.time>=scene.duration)return nextMatch()
      paint()
    }
    clock.last=now
    clock.frame=requestAnimationFrame(tick)
  }
  paint()
  syncSound()
  clock.last=performance.now()
  clock.frame=requestAnimationFrame(tick)
}
function nextMatch() {
  if(current+1===matches.length) return result()
  current++
  showMatch()
}
function sparks(host,count,celebrate) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const colors=['#ffb020','#ff7358','#45d899','#42c5ed','#ffdd56']
  for(let i=0;i<count;i++) {
    const particle=document.createElement('i')
    particle.className=celebrate?'confetti':'spark'
    const angle=i/count*2*Math.PI
    const distance=40+Math.random()*40
    const x=celebrate?Math.random()*240-120:Math.cos(angle)*distance
    const y=celebrate?innerHeight+80:Math.sin(angle)*distance
    if(celebrate) particle.style.left=(Math.random()*100)+'%'
    particle.style.background=colors[i%(celebrate?5:2)]
    host.append(particle)
    const animation=particle.animate([
      {transform:'rotate(0deg)'},
      {transform:'translate('+x+'px,'+y+'px) rotate(390deg) scale(.6)',opacity:0}
    ],{duration:celebrate?1800+Math.random()*1350:440/speed,delay:celebrate?Math.random()*750:0,fill:'both'})
    animation.onfinish=()=>particle.remove()
  }
}
function result() {
  stopMatch()
  const champion=matches.at(-1).winner
  arena.innerHTML=`<div class="panel result">
  <div class="crown" aria-hidden="true">🏆</div><h1>${champion.name}夺冠！</h1>
  <img class="winner" alt="${champion.name}" src="${champion.image}">
  <p>${team.length} 名选手 · ${matches.length} 场对决 · 冠军招式「${champion.move}」</p>
  <div class="controls"><button data-go="battle">调整阵容</button><button data-go="replay">回放比赛</button>
  <button data-go="start" class="button orange">再来一局</button></div>
  <details><summary>查看每场战报</summary>${matches.map(({pair,turns,winner},i)=>`<div class="report"><small>第 ${i+1} 场 · ${turns.length} 回合</small><span>${pair[0].name} vs ${pair[1].name}</span><b>${winner.name} 胜</b></div>`).join('')}</details></div>`
  window.scrollTo(0,0)
  sparks($('.result'),80,true)
  ;[523,659,784,1047].forEach((n,i)=>tone(n,.32,i*.125,n))
}
function updateTeam() {
  if(page==='battle') return lobby()
  document.querySelectorAll('.card .add').forEach(btn=>btn.outerHTML=add(dinosaurs[+btn.dataset.id]))
  renderBench()
}
function pick() {
  if(page==='battle') {
    if(previous==='fav' && !favorites.size) navigate('home')
    else navigate(previous,true)
  } else {
    const available=Array.from(document.querySelectorAll('.card .add')).find(b=>!team.includes(+b.dataset.id))
    if(!available) navigate('home')
    const first=Array.from(document.querySelectorAll('.card .add')).find(b=>!team.includes(+b.dataset.id))
    if(first) {
      first.focus({preventScroll:true})
      first.scrollIntoView({block:'center',behavior:'smooth'})
      toast('点 ＋ 加入对战阵容')
    } else toast('所有角色都已入选！')
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-go]')
  if(!btn) return
  const go=btn.dataset.go,id=+btn.dataset.id,d=dinosaurs[id]
  if(go!=='sound') tone(460,.08)
  switch(go) {
    case 'home':case 'fav':case 'battle':case 'arcade':navigate(go);break
    case 'sound':sound=!sound;save();updateSound();tone();syncSound();break
    case 'help':help();break
    case 'reset':navigate(page);break
    case 'group':group=id;renderCards();break
    case 'era':era=id;filters();break
    case 'info':info(d);break
    case 'listen':readCard(d);break
    case 'close':popup.close();break
    case 'star':
      if(favorites.has(id)) favorites.delete(id)
      else {favorites.add(id);tone(750,.15,.05)}
      save()
      if(page==='fav') renderCards()
      document.querySelectorAll('.favorite[data-id="'+id+'"]').forEach(b=>b.outerHTML=star(d))
      break
    case 'add':
      if (team.includes(id)) team=team.filter(n=>n!==id)
      else {team.push(id);tone(660,.14,.07)}
      if (popup.open) popup.close()
      updateTeam()
      break
    case 'pick':pick();break
    case 'random':
      team=shuffle(dinosaurs).slice(0,2).map(d=>d.id)
      updateTeam()
      toast(team.map(n=>dinosaurs[n].name).join('  VS  '))
      break
    case 'clear':team=[];updateTeam();break
    case 'all':team=dinosaurs.map(d=>d.id);updateTeam();break
    case 'start':start();break
    case 'replay':start(true);break
    case 'speed':
      speed=speed===1?2:speed===2?3:1
      btn.textContent=speed+'× 速度'
      syncSound()
      break
    case 'resume':case 'pause':
      pauseMatch(!paused)
      break
    case 'next':nextMatch();break
    case 'finish':result();break
  }
})
popup.addEventListener('click',e=>{
  const r=popup.getBoundingClientRect()
  if(e.target===popup&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) popup.close()
})
updateSound()
navigate('home')

function sky(){
  const layer=document.createElement('div')
  layer.className='sky'
  layer.setAttribute('aria-hidden','true')
  const plants=[[3,.89,'#47ad72','#218d68'],[21,.64,'#58bb6a','#2d9962'],[43,.81,'#48b76c','#209a61'],[60,.58,'#93d957','#50b75f'],[12,.53,'#9bdf5e','#5ac65e'],[37,.51,'#6dd16a','#41b167'],[65,.32,'#c7e760','#90d759']].map(([r,s,c,d])=>`<i style="--rot:${r}deg;--s:${s};--c:${c};--d:${d}"></i>`).join('')
  layer.innerHTML=[[-6,20,.89,.79],[14,16,.47,.63],[85,20,1.2,.82],[65,16,.52,.67],[40,34,1,.6],[-8,32.5,1.1,.4],[94,34,1,.5]].map(([x,y,s,a])=>`<b style="--x:${x}%;--y:${y}%;--s:${s};--a:${a}"></b>`).join('')+
  [[3,49,-25],[5,56,15],[94,50,14],[92,43,-25]].map(([x,y,r])=>`<span style="--x:${x}%;--y:${y}%;--rot:${r}deg">${icon('paw')}</span>`).join('')+plants+'<div class="right">'+plants+'</div>'
  document.body.prepend(layer)
}
sky()

