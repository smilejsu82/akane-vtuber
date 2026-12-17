import {createRig} from './render.js';
import {unpack,rest} from './motion.js';
const actor=await createRig(document.querySelector('canvas'));
let current=rest(0),last=performance.now(),then=-5000;
const link=new EventSource('/stream');
link.onmessage=e=>{then=performance.now();current=unpack(JSON.parse(e.data))};
function tick(now){
 const dt=Math.min(.065,(now-last)/1000);last=now;
 if(now-then>600){
  const s=rest(now/1000);
  for(const k in s)current[k]+=(s[k]-current[k])*(1-Math.exp(-dt*9))
 }
 // The control window has already applied its selected horizontal stop.
 actor.drawMapped(current,now/1000,dt);requestAnimationFrame(tick)
}
requestAnimationFrame(tick);
