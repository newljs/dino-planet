// Xbox 标准布局。所有操作仍由页面原有的按钮处理，包括音效、存档和比赛状态。
;(() => {
  if (!navigator.getGamepads) return
  const hints=$('#padHints')
  const tabs=['home','battle','arcade','fav']
  const common='A 确认|B 返回'
  const guides={
    album:common+'|X 加入 / 移出|Y 收藏|LB/RB 切页|☰ 开赛|视图 帮助',
    lobby:common+'|LB/RB 切页|☰ 开赛|视图 帮助',
    arcade:common+'|X 选 1P|Y 选对手|LB/RB 切页|☰ 开赛',
    overlay:'A 确认|☰ 继续',
    fight:'A 确认|B 阵容|X 倍速|Y 下一场|☰ 暂停 / 继续',
    result:common+'|右摇杆 滚动战报|☰ 再来一局'
  }
  let active=false, cursor, screen, returnTo, lastCard

  function select(el) {
    if (!el) return
    cursor=el
    el.focus({preventScroll:true})
    if (el.matches('.open')) lastCard={page,id:el.dataset.id}
    el.scrollIntoView({block:'nearest',inline:'nearest'})
  }

  function refresh(preferred) {
    if (Arcade.running) return leave()
    const modal=popup.open
    const arcade=page==='arcade'
    const view=modal?popup:arcade?$('#arcade .arcSetup, .arcOverlay>div'):page!=='battle'?page:arena.firstElementChild
    if (view===screen && cursor?.isConnected) return
    const from=screen
    screen=view
    if (modal) {
      if (from!==popup) returnTo=cursor
      select(preferred || $('.arcGrid [aria-pressed="true"]') || $('.arcGrid button') || $('#popup .add') || $('#popup .close'))
      return
    }
    const mode=arcade?(view.matches('.arcSetup')?'arcade':'overlay'):
      page!=='battle'?'album':playback?'fight':view.matches('.result')?'result':'lobby'
    let guide=guides[mode]
    if (mode==='fight' && current===matches.length-1) guide=guide.replace('下一场','看结果')
    if (mode==='overlay') guide='A 确认|☰ '+view.querySelector('.button').textContent
    if (mode==='arcade' && view.querySelector('.questPair')) guide=common+'|X 选角色|LB/RB 切页|☰ 闯关'
    hints.innerHTML=guide.split('|').map(s=>{
      const [key,...label]=s.split(' ')
      return `<span><b class="key${key}">${key}</b>${label.join(' ')}</span>`
    }).join('')
    if (preferred) return select(preferred)
    if (from===popup && returnTo?.isConnected) return select(returnTo)
    if (arcade) select(view.querySelector('.button'))
    else if (mode==='album') {
      const cards=$('#cards')
      const saved=lastCard?.page===page && cards.querySelector(`.open[data-id="${lastCard.id}"]`)
      const visible=scrollY && Array.from(cards.querySelectorAll('.open')).find(el=>el.getBoundingClientRect().top>=0)
      select(saved || visible || cards.querySelector('button'))
    } else if (mode==='fight') select($('.controls [data-go="pause"]'))
    else select(mode==='lobby' && team.length<2 ? $('.pick') : $('.controls [data-go="start"]'))
  }

  // 按实际布局分行，兼容卡片列数变化、按钮换行和独立滚动的阵容。
  function rows() {
    const list=[]
    function append(selector) {
      let y=-Infinity
      for (const el of document.querySelectorAll(selector)) {
        const rect=el.getBoundingClientRect()
        if (!rect.width) continue
        const center=rect.top+rect.height/2
        if (Math.abs(center-y)>12) {
          y=center
          list.push([])
        }
        list.at(-1).push({el,x:rect.left+rect.width/2})
      }
    }
    if (popup.open) {
      append('#popup .close,#popup .favorite')
      append('#listen,#popup .add')
      append('.arcGrid button,.arcPager button')
    } else {
      if (matchMedia('(max-width:760px)').matches) {
        append('.tools button')
        append('nav button')
      } else append('nav button,.tools button')
      if (page==='arcade') {
        append('.arcModes button,.arcPair button,.arcActions button,.arcOverlay button')
      } else if (page!=='battle') {
        append('#eras button,#groups button')
        append('#cards .open,#cards .empty button')
      } else {
        append('.roster button,.battleTop button')
        append('.controls button,summary')
      }
    }
    return list.map(row=>row.sort((a,b)=>a.x-b.x))
  }

  function move(key) {
    const step=key==='up'||key==='lt'?-1:1
    const jump=key==='lt'||key==='rt'
    if (popup.open && popup.matches('.helpPanel')) {
      if (key!=='left' && key!=='right') popup.scrollBy(0,step*popup.clientHeight*.65)
      return
    }
    if (cursor.matches('summary') && cursor.parentElement.open &&
        (jump || key==='down' || (key==='up' && cursor.getBoundingClientRect().top<0))) {
      window.scrollBy(0,step*innerHeight*.65)
      return
    }
    const list=rows()
    const i=list.findIndex(row=>row.some(item=>item.el===cursor))
    if (i<0) return
    const row=list[i], j=row.findIndex(item=>item.el===cursor)
    if (key==='left'||key==='right') return select(row[j+(key==='left'?-1:1)]?.el)
    const next=list[Math.max(0,Math.min(list.length-1,i+step*(jump?4:1)))]
    const distance=item=>Math.abs(item.x-row[j].x)
    select(next.reduce((a,b)=>distance(a)<=distance(b)?a:b).el)
  }

  function press(key) {
    if (key==='a') {
      cursor.click()
      if (cursor.matches('summary')) cursor.scrollIntoView({block:'start'})
      return
    }
    if (popup.open) {
      if (key==='b'||key==='view') popup.close()
      if (key==='x') $('#popup .add')?.click()
      if (key==='y') $('#popup .favorite')?.click()
      return
    }
    if (key==='view') return $('.tools [data-go="help"]').click()
    if (key==='b') {
      if (page==='arcade') {
        // 对局画面（进行中、暂停、结算）B 键一律不返回，避免战斗出招时误触退出。
        if (!$('.arcMatch')) navigate('home')
      } else if (page==='battle') {
        if (playback || $('.result')) navigate('battle')
        else pick()
      } else if (page==='fav') navigate('home')
      else if (group || era || $('#query').value) {
        lastCard=null
        navigate('home')
      } else select($('#cards .open'))
      return
    }
    if (playback) {
      if (key==='menu') $('.controls [data-go="pause"]').click()
      if (key==='x') $('[data-go="speed"]').click()
      if (key==='y') ($('[data-go="next"]') || $('[data-go="finish"]')).click()
      return
    }
    if (page==='arcade') {
      if (key==='menu') return $('#arcade .arcSetup .button, .arcOverlay .button').click()
      if ($('.arcMatch')) return
      if (key==='x'||key==='y') {
        const side=key==='x'?0:1,pos=cursor.dataset.pos||0
        const card=$(`.contender.side${side}[data-pos="${pos}"]`)
        if (card) {
          select(card)
          card.click()
        }
        return
      }
    }
    if (key==='menu') return (page==='battle'?arena:bench).querySelector('[data-go="start"]').click()
    if (page==='battle' && $('.result')) return
    if (key==='lb'||key==='rb') {
      const dest=tabs[(tabs.indexOf(page)+(key==='lb'?-1:1)+tabs.length)%tabs.length]
      if (dest!=='battle') lastCard=null
      navigate(dest)
    }
    if (key==='x') cursor.closest('.card')?.querySelector('.add').click()
    if (key==='y') cursor.closest('.card')?.querySelector('.favorite').click()
  }

  function handle(key) {
    // 对局画面（进行中、暂停、结算）B 键一律忽略，只留给战斗中的专属技。
    if (key==='b' && page==='arcade' && $('.arcMatch')) return
    if (!active) {
      active=true
      document.body.classList.add('pad')
      refresh()
    }
    if (popup.open && popup.matches('.arcPicker') && ['lt','rt','lb','rb'].includes(key)) {
      Arcade.flip(key==='lt'||key==='lb'?-1:1)
      return select($('.arcGrid button'))
    }
    if (['up','down','left','right','lt','rt'].includes(key)) return move(key)
    const before=cursor, was=page
    const item=before.closest('.roster button,.card')
    const index=item && Array.from(item.parentElement.children).indexOf(item)
    press(key)
    // 筛选、移除选手等操作会重建按钮，尽量保留操作前的位置。
    let preferred
    if (before.dataset.arc==='select' && returnTo?.matches('.contender')) {
      const {side,pos}=returnTo.dataset
      preferred=$(`.contender.side${side}[data-pos="${pos}"]`)
    }
    if (!before.isConnected && was===page) {
      if (before.dataset.arc==='level') preferred=$('[data-arc="level"]')
      const go=before.dataset.go
      if (go==='group'||go==='era') preferred=$(`[data-go="${go}"][data-id="${before.dataset.id}"]`)
      else if (go==='star' && popup.open) preferred=$('#popup .favorite')
      else if (item && (go==='add' || key==='y')) {
        const items=document.querySelectorAll(go==='add'?'.roster button':'#cards .open')
        preferred=items[index] || items[items.length-1]
      }
    }
    refresh(preferred)
  }

  function leave() {
    if (!active) return
    active=false
    document.body.classList.remove('pad')
    screen=cursor=returnTo=lastCard=null
  }
  for (const event of ['pointerdown','keydown','wheel']) document.addEventListener(event,leave)

  const actions={0:'a',1:'b',2:'x',3:'y',4:'lb',5:'rb',8:'view',9:'menu'}
  const directions={12:'up',13:'down',14:'left',15:'right',6:'lt',7:'rt'}
  let previous=[], held='', repeatAt=0, lastTime=0, waitRelease=false
  window.addEventListener('blur',()=>{waitRelease=true})
  function poll(now) {
    requestAnimationFrame(poll)
    if (document.hidden || !document.hasFocus()) return
    if (Arcade.running) {
      waitRelease=true
      return leave()
    }
    const pads=connectedPads()
    // 本地双人选角时共用一个选框，两支手柄都能翻页、换人和调整出场顺序。
    let pad=pads[0]
    if (page==='arcade' && pads.length>1 && $('.arcModes [data-arc="duo"][aria-pressed="true"]')) {
      const hasInput=p=>p.buttons.some(b=>b.pressed||b.value>.5) || Math.max(Math.abs(p.axes[0]),Math.abs(p.axes[1]))>.5
      if (!hasInput(pad) && hasInput(pads[1])) pad=pads[1]
    }
    if (!pad) {
      previous=[]
      held=''
      return leave()
    }
    if (active) refresh()
    const pressed=pad.buttons.map(b=>b.pressed || b.value>.5)
    const key=actions[pressed.findIndex((on,i)=>on && actions[i] && !previous[i])]
    previous=pressed
    const [x,y,,scroll]=pad.axes
    let dir=directions[pressed.findIndex((on,i)=>on && directions[i])]
    if (!dir && Math.max(Math.abs(x),Math.abs(y))>.5)
      dir=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')
    if (waitRelease) {
      if (!pressed.some(Boolean) && !dir) waitRelease=false
      held=''
      return
    }
    if (key) handle(key)
    else if (dir && (dir!==held || now>=repeatAt)) {
      handle(dir)
      repeatAt=now+(held===dir?115:370)
    }
    held=dir
    if (active && Math.abs(scroll)>.25 && (popup.open || (page==='battle' && $('.result details[open]')))) {
      const target=popup.open?popup:window
      target.scrollBy(0,scroll*Math.min(50,now-lastTime)*.85)
    }
    lastTime=now
  }
  requestAnimationFrame(poll)
})()
