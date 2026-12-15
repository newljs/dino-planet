// 在项目目录运行 node build.cjs 生成可单独分享的离线版。
const fs=require('node:fs')
const vm=require('node:vm')
const read=name=>fs.readFileSync(name,'utf8')
function uri(path) {
  const type={svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'}[path.split('.').pop()]
  return 'data:'+type+';base64,'+fs.readFileSync(path).toString('base64')
}
const data=read('data.js')
const pictures=vm.runInNewContext(data+';dinosaurs.map(d=>d.image)').map(uri)
const style=read('style.css').replace(/assets\/[\w.-]+/g,path=>uri(path))
const source=[data,`const pictures=${JSON.stringify(pictures)}
dinosaurs.forEach((d,i)=>{
  const bytes=Uint8Array.from(atob(pictures[i].split(',')[1]),c=>c.charCodeAt(0))
  d.image=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
})`,read('game.js'),read('actors.js'),read('soundtrack.js'),read('battle.js'),read('arcade.js'),read('app.js'),read('arcade-ui.js'),read('gamepad.js')].join('\n')
const html=read('index.html')
  .replace(/<script defer[^>]*><\/script>\s*/g,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+style+'</style>')
  .replace('</body>',()=>'<script>'+source+'</script>\n</body>')
  .replaceAll('assets/valley.webp',uri('assets/valley.webp'))
  .replaceAll('assets/logo.svg',uri('assets/logo.svg'))
  .replace('</head>',()=> '<!--\n'+read('assets/OFL-License.txt')+'\n-->\n</head>')
fs.writeFileSync('恐龙星球.html',html)
console.log('离线版已生成，共 '+pictures.length+' 个角色。')
