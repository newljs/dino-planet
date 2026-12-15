const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const {dinosaurs,tournament} = vm.runInNewContext(
  fs.readFileSync('data.js','utf8') + '\n' + fs.readFileSync('game.js','utf8') +
  '\n;({dinosaurs,tournament})'
)

assert.equal(new Set(dinosaurs.map(d=>d.name)).size,dinosaurs.length)
assert.equal(dinosaurs.length,500)
for(const key of ['latin','move','fact','image']){
  assert.equal(new Set(dinosaurs.map(d=>d[key])).size,dinosaurs.length,key)
}
const hashes=new Set()
for (const d of dinosaurs) {
  assert(['恐龙','翼龙','海生爬行动物'].includes(d.group))
  assert(d.length==='-'||Number(d.length)>0)
  hashes.add(require('node:crypto').createHash('sha256').update(fs.readFileSync(d.image)).digest('hex'))
  assert(fs.existsSync(d.image), d.name)
  assert(['三叠纪','侏罗纪','白垩纪'].includes(d.era),d.name)
  assert(d.latin && d.move && d.fact && d.length && d.region,d.name)
  assert([d.power,d.defense,d.speed].every(n=>n>0 && n<=100),d.name)
}
assert.equal(hashes.size,dinosaurs.length)
let count=0
for (const n of [...Array.from({length:44},(_,i)=>i+2),63,64,65,127,128,129,255,256,257,499,500]) {
  for (let repeat=0;repeat<(n>45?3:30);repeat++) {
    const remaining = new Set(dinosaurs.slice(0,n))
    const games = tournament([...remaining])
    assert.equal(games.length,n-1)
    for (const {pair,winner,turns} of games) {
      assert(pair.includes(winner))
      assert(pair.every(d=>remaining.has(d)))
      assert.notEqual(pair[0],pair[1])
      remaining.delete(pair.find(d=>d!==winner))
      let last=[100,100]
      for (const {hp,attacker,loss} of turns) {
        assert.equal(last[1-attacker]-loss,hp[1-attacker])
        assert.equal(last[attacker],hp[attacker])
        assert(loss>0 && hp.every(n=>n>=0))
        last=hp
      }
      assert.equal(last[pair.indexOf(winner)^1],0)
      assert(last[pair.indexOf(winner)]>0)
    }
    assert.equal(remaining.size,1)
    assert(remaining.has(games.at(-1).winner))
    count++
  }
}
console.log(dinosaurs.length+' 个角色，'+count+' 次模拟赛通过测试。')

const arcade=vm.runInNewContext(['actors','arcade'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+';DinoArcade')
function closePair(i=0) {
  const g=arcade.create([dinosaurs[i],dinosaurs[(i+1)%dinosaurs.length]])
  g.players[1].x=g.players[0].x+g.gap
  return g
}
function advance(g,frames,p1={},p2={}) {
  for(let i=0;i<frames;i++) g.step(p1,p2)
}
const miss=arcade.create(dinosaurs.slice(0,2))
advance(miss,20,{light:true})
assert.equal(miss.players[1].hp,100)
const block=closePair(),hit=closePair(),jump=closePair()
advance(block,20,{light:true},{guard:true})
advance(hit,20,{light:true})
advance(jump,20,{light:true},{jump:true})
assert(block.players[1].hp>hit.players[1].hp)
assert.equal(jump.players[1].hp,100)
const trade=closePair()
trade.players.forEach(p=>p.hp=1)
advance(trade,20,{heavy:true},{heavy:true})
assert.equal(trade.winner,-1)
assert.equal(trade.impacts.length,2)
const finalTick=trade.ticks
const outro=arcade.frame(trade,false,.4)
assert.equal(outro.impacts.length,2)
assert(outro.impacts.every(hit=>hit.dt>=.4))
assert.equal(trade.ticks,finalTick)
const tie=closePair()
assert.equal(tie.remaining,180*60)
advance(tie,180*60-1)
assert.equal(tie.winner,null)
advance(tie,1)
assert.equal(tie.winner,-1)
const timeout=closePair()
timeout.players[0].hp=80
advance(timeout,180*60)
assert.equal(timeout.winner,1)
for(let i=0;i<dinosaurs.length;i++) {
  const g=closePair(i)
  advance(g,15,{special:true})
  const windup=arcade.frame(g,false).poses[0]
  assert(windup.skill && windup.charge>0 && windup.charge<1 && windup.contact<0)
  assert.equal(arcade.frame(g,true).poses[0].spin,0)
  advance(g,9,{special:true})
  assert(g.players[1].hp<100 && g.players[0].cool>0)
  assert.equal(arcade.frame(g,false).impacts[0].dt,0)
  const life=g.players[1].hp
  advance(g,80,{special:true})
  assert.equal(g.players[1].hp,life)
  for(const p of arcade.frame(g,false).poses) assert(Number.isFinite(p.x+p.y+p.tilt))
}
for(let level=0;level<3;level++){
  let seed=42
  const g=arcade.create(dinosaurs.slice(0,2),level,()=>((seed=seed*16807%2147483647)/2147483647))
  for(let i=0;i<180*60;i++)g.step({})
  assert.equal(g.winner,1)
  assert.equal(g.players[0].hp,0)
}
console.log('街机对战命中、格挡、跳跃、平局、限时、500 种专属技及三档电脑对手测试通过。')

for (const results of [[0,0],[1,1],[0,1,0],[1,0,1]]) {
  const series=arcade.series([[1,2,3],[4,5,6]])
  for (const [i,result] of results.entries()) {
    assert.equal(series.complete,false)
    series.record(-1)
    assert.deepEqual([...series.pair],[i+1,i+4])
    series.record(result)
  }
  assert(series.complete)
  assert.equal(series.pair,null)
  assert.equal(series.wins[results.at(-1)],2)
}
const run=arcade.series([[0],Array.from({length:30},(_,i)=>i+1)])
for(let i=0;i<30;i++){
  run.record(1)
  run.record(-1)
  assert.equal(run.complete,false)
  assert.deepEqual([...run.pair],[0,i+1])
  run.record(0)
}
assert(run.complete)
assert.equal(run.index,30)
assert.equal(run.pair,null)
console.log('3 分钟计时、三局两胜、平局重赛、单人 30 关和总冠军判定通过。')

// Exercise all body plans and special moves, including the fastest playback mode.
const {DinoAudio,DinoBattle,duel}=vm.runInNewContext(
  ['game','actors','battle','soundtrack'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+
  '\n;({DinoAudio,DinoBattle,duel})'
)
assert(fs.existsSync('assets/valley.webp'))
for (let i=0;i<dinosaurs.length;i++){
  const match=duel(dinosaurs[i],dinosaurs[(i+1)%dinosaurs.length])
  const scene=DinoBattle.sceneFor(match)
  assert(scene.models.every(m=>m.size>0 && m.special && m.reach))
  for(const [index,player] of match.pair.entries()){
    assert.equal(scene.turns.find(t=>t.attacker===index).label,player.move)
  }
  assert(scene.turns.every(turn=>turn.label))
  for(const speed of [1,2,3]){
    const pcm=DinoAudio.render(scene,speed)
    assert.equal(pcm.length,Math.ceil(DinoAudio.rate*scene.duration/speed))
    let peak=0
    for(const value of pcm)peak=Math.max(peak,Math.abs(value))
    assert(peak>.1 && peak<=1,'Invalid audio for '+dinosaurs[i].name)
  }
}
console.log(dinosaurs.length+' 个角色与 '+dinosaurs.length*3+' 条不同倍速的对战音轨通过测试。')
