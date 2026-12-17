// No webcam, microphone, network or running OBS instance required.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const file=f=>fs.readFileSync(path.join(__dirname,'..',f));
const manifest=JSON.parse(file('rig/manifest.json'));
assert.equal(manifest.layers.length,94);
assert.equal(new Set(manifest.layers.map(l=>l.name)).size,94);
for(const layer of manifest.layers){
 assert.match(layer.name,/^\w+$/);
 const png=file('rig/'+layer.name+'.png');
 assert.equal(png.readUInt32BE(16),layer.w,layer.name);
 assert.equal(png.readUInt32BE(20),layer.h,layer.name);
}
const html=file('studio/index.html').toString();
const prompt=html.match(/<textarea[^>]*id="prompt"[^>]*>([\s\S]*?)<\/textarea>/)[1];
assert.equal(prompt.replaceAll('&lt;','<').replaceAll('&amp;','&'),file('SETUP.ja.txt').toString().trim());
const app=file('studio/app.js').toString();
for(const [,key] of html.matchAll(/data-msg="(\w+)"/g))assert(app.includes(' '+key+':['),key);
console.log('PASS avatar layers, UI keys, setup prompt');
(async()=>{
 const {limitYaw,defaultTurn,maxTurn}=await import('data:text/javascript;base64,'+file('studio/render.js').toString('base64'));
 assert.equal(defaultTurn,15); assert.equal(maxTurn,20);
 for(let deg=0;deg<=20;++deg){
  let last=0;
  for(let i=0;i<=100;i++){
   const v=i/100,u=limitYaw(v,deg);
   assert(Number.isFinite(u)&&u>=last&&Math.abs(u+limitYaw(-v,deg))<1e-9);
   last=u;
  }
  assert(Math.abs(last*.653*180/Math.PI-deg)<1e-6);
 }
 console.log('PASS symmetric yaw limits 0–20 degrees');
})().catch(e=>{console.error(e);process.exitCode=1});
