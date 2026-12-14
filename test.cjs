const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const {dinosaurs,tournament} = vm.runInNewContext(
  fs.readFileSync('data.js','utf8') + '\n' + fs.readFileSync('game.js','utf8') +
  '\n;({dinosaurs,tournament})'
)

assert.equal(new Set(dinosaurs.map(d=>d.name)).size,dinosaurs.length)
for (const d of dinosaurs) {
  assert(fs.existsSync(d.image), d.name)
  assert(['三叠纪','侏罗纪','白垩纪'].includes(d.era),d.name)
  assert(d.latin && d.move && d.fact && d.length && d.region,d.name)
  assert([d.power,d.defense,d.speed].every(n=>n>0 && n<=100),d.name)
}
let count=0
for (let n=2;n<=dinosaurs.length;n++) {
  for (let repeat=0;repeat<30;repeat++) {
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
console.log(dinosaurs.length+' 种恐龙，'+count+' 次模拟赛通过测试。')

// Exercise all body plans and special moves, including the fastest playback mode.
const {DinoAudio,DinoBattle,duel}=vm.runInNewContext(
  ['game','actors','battle','soundtrack'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+
  '\n;({DinoAudio,DinoBattle,duel})'
)
assert(fs.existsSync('assets/valley.webp'))
for (let i=0;i<dinosaurs.length;i++){
  const match=duel(dinosaurs[i],dinosaurs[(i+1)%dinosaurs.length])
  const scene=DinoBattle.sceneFor(match)
  assert(scene.models.every(m=>m.size>0 && m.special))
  assert(scene.turns.every(turn=>turn.label))
  for(const speed of [1,2,3]){
    const pcm=DinoAudio.render(scene,speed)
    assert.equal(pcm.length,Math.ceil(DinoAudio.rate*scene.duration/speed))
    let peak=0
    for(const value of pcm)peak=Math.max(peak,Math.abs(value))
    assert(peak>.1 && peak<=1,'Invalid audio for '+dinosaurs[i].name)
  }
}
console.log('45 种角色与 135 条不同倍速的对战音轨通过测试。')
