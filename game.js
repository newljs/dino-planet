// 游戏属性只服务于比赛。先生成完整赛程，让快进、重播和逐回合播放得到相同的结果。
function shuffle(list) {
  const copy = list.slice()
  for (let i=copy.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
function duel(a,b) {
  const pair = [a,b], hp = [100,100], turns = []
  let attacker = Math.random() < .5+(a.speed-b.speed)*.006 ? 0 : 1
  while (hp[0] && hp[1]) {
    const target = 1-attacker, source = pair[attacker], rival = pair[target]
    const boost = Math.random() < source.speed/480
    const guard = !boost && Math.random() < rival.defense/600
    let hit = 21 + (source.power-rival.defense)*.22 + Math.random()*10
    if (boost) hit *= 1.45
    if (guard) hit *= .6
    const loss = Math.min(hp[target], Math.round(hit))
    hp[target] -= loss
    turns.push({attacker, loss, hp:hp.slice(), effect:boost?'超强一击':guard?'成功格挡':''})
    attacker = target
  }
  return {pair,turns,winner:hp[0]?a:b}
}
function tournament(fighters) {
  let pool = shuffle(fighters)
  const matches = []
  // 首轮轮空后，余下的选手数为 2 的幂。
  while (pool.length>1) {
    const pairs = pool.length - 2**Math.floor(Math.log2(pool.length-1))
    const next = pool.slice(2*pairs)
    for(let i=0;i<2*pairs;i+=2) {
      const match = duel(pool[i],pool[i+1])
      next.push(match.winner)
      matches.push(match)
    }
    pool = shuffle(next)
  }
  return matches
}
