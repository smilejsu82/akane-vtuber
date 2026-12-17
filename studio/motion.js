export const clamp=(v,m=-1,M=1)=>Math.min(M,Math.max(m,v));
export function rest(t){
 const b=clamp((.114-Math.abs(t%4.37-2.42))*13,0,1);
 return {yaw:0,pitch:0,roll:0,eyeR:b,eyeL:b,gazeX:0,gazeY:0,jaw:0,smile:0,brow:0,breath:Math.sin(t*1.54)+0,wind:.38,round:0,grin:0,focus:0}
}
const keys=Object.keys(rest(0));
export const unpack=v=>Object.fromEntries(keys.map((k,i)=>[k,v[i]]));
export const pack=s=>keys.map(k=>+clamp(s[k]).toFixed(4));
const ramp=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function demo(t){
 const poses=[[0,-.23,.06,-.27,.10,.18],[1.18,.13,-.15,.18,.22,.11],[1.80,.18,.11,.12,.0,.05],[2.67,.49,-.04,.34,-.24,.21],[3.21,.52,.10,.45,-.34,.45],[4.32,-.08,-.14,-.38,-.02,.74],[4.90,-.27,.01,-.31,.34,.52],[5.48,-.24,.13,-.32,.06,.17],[6.26,-.47,-.10,-.18,-.39,.21],[7.31,-.21,.06,.11,.15,.07],[8.54,.39,-.07,.33,.3,.04],[9.37,.14,.14,.26,-.20,.10],[10.2,-.23,.06,-.27,.10,.18]];
 t=Math.max(0,t)%10.2;
 const i=poses.findIndex(a=>a[0]>t),a=poses[i-1],b=poses[i];
 const k=ramp((t-a[0])/(b[0]-a[0]));
 const [,yaw,pitch,roll,gazeX,smile]=a.map((f,i)=>f+(b[i]-f)*(i===4?ramp(k*3):k));
 const emote=1-ramp((Math.abs(t-4.18)-.16)/.25);
 const blink=clamp((.11-Math.abs(t-1.51))*14,0,1)+clamp((.115-Math.abs(t-8.99))*14,0,1);
 return {yaw,pitch:pitch+Math.sin(t*10)*.032,roll,gazeX,gazeY:.1*Math.sin(t*3),smile,brow:.14*Math.sin(t*6)+smile*.5,eyeL:emote+blink,eyeR:Math.max(emote,blink,1-ramp((Math.abs(t-6.63)-.16)/.13)),wind:.93,round:1-ramp((Math.abs(t-2.26)-.11)/.18),grin:1-ramp((Math.abs(t-6.62)-.16)/.14),focus:1-ramp((Math.abs(t-8.04)-.1)/.18)}
}
// MediaPipe's x and z use image width, y uses image height. Measure the gap
// normal to the eye line so tilting the head does not look like speaking.
export function sampleFace(result,width,height){
 const bs=result.faceBlendshapes?.[0]?.categories,m=result.facialTransformationMatrixes?.[0]?.data;
 if(!bs||!m||![0,1,8,9,10].every(i=>Number.isFinite(m[i])))return;
 const b=Object.fromEntries(bs.map(c=>[c.categoryName,c.score]));
 const get=k=>Number.isFinite(b[k])?b[k]:0;
 const pair=k=>(get(k+'Left')+get(k+'Right'))*.5;
 // Selfie mirror on screen. Rotation matrices use y-up, the rig is y-down.
 const s={yaw:-Math.atan2(m[8],m[10]),pitch:-Math.atan2(m[9],Math.hypot(m[8],m[10])),
  roll:Math.atan2(m[1],m[0]),eyeR:get('eyeBlinkLeft'),eyeL:get('eyeBlinkRight'),
  gazeX:get('eyeLookInLeft')+get('eyeLookOutRight')-get('eyeLookInRight')-get('eyeLookOutLeft'),
  gazeY:2*(pair('eyeLookDown')-pair('eyeLookUp')),
  brow:1.7*get('browInnerUp')-2*pair('browDown'),smile:pair('mouthSmile'),
  jaw:get('jawOpen'),shut:get('mouthClose'),stretch:pair('mouthStretch'),
  purse:Math.max(get('mouthFunnel')*1.2,get('mouthPucker')),frown:pair('mouthFrown')};
 const p=result.faceLandmarks?.[0];
 if(p&&width>0&&height>0&&[33,263,13,14,82,87,312,317,61,291].every(i=>p[i])){
  const dx=(a,b)=>p[b].x-p[a].x,dy=(a,b)=>(p[b].y-p[a].y)*height/width;
  const len=(a,b)=>Math.hypot(dx(a,b),dy(a,b),(p[b].z??0)-(p[a].z??0));
  const ex=dx(33,263),ey=dy(33,263),span=len(33,263),proj=Math.hypot(ex,ey);
  if(span>.025&&proj>.02){
   const gap=(a,b)=>(dy(a,b)*ex-dx(a,b)*ey)/proj;
   const opening=(2*gap(13,14)+gap(82,87)+gap(312,317))/(4*span*Math.max(.78,Math.cos(s.pitch)));
   const w=len(61,291)/span;
   if(Number.isFinite(opening)&&Number.isFinite(w)&&w>.15&&w<1.4){
    s.gap=Math.max(0,opening);s.width=w;
   }
  }
 }
 return s;
}
// A blink, tracking noise or an open mouth at calibration must not erase speech.
export function calibrate(samples){
 const z={};
 for(const k of ['yaw','pitch','roll','gazeX','gazeY','brow','gap','jaw','smile','width','purse']){
  const v=samples.map(s=>s[k]).filter(Number.isFinite).sort((a,b)=>a-b),n=v.length;
  if(n)z[k]=(v[(n-1)>>1]+v[n>>1])/2;
 }
 if(z.gap>.03){delete z.gap;delete z.width;delete z.jaw;delete z.smile;delete z.purse}
 if(z.width)z.width=clamp(z.width,.42,.70);
 z.jaw=Math.min(z.jaw||0,.065);z.smile=Math.min(z.smile||0,.28);z.purse=Math.min(z.purse||0,.24);
 return z;
}
const sat=x=>clamp(x,0,1);
export function track(s,z={},gain=1){
 const delta=k=>s[k]-(z[k]??0);
 const blink=v=>ramp((v-.07)/.54);
 const smile=sat(delta('smile')*1.25),jawSignal=sat((delta('jaw')-.015-s.shut*.55)*1.9);
 const gap=Math.max(0,(s.gap??0)-(z.gap||0)-.009);
 // Lip contact has priority over an open jaw. Keep a blendshape fallback
 // for inputs without usable landmarks. Use width as well as lip rounding.
 const aperture=s.gap==null?jawSignal:gap*3.55+.16*jawSignal*ramp(gap/.04);
 const w=s.width/(z.width||.56);
 const narrow=Number.isFinite(w)?ramp((.96-w)/.29):0;
 const spread=Number.isFinite(w)?ramp((w-1.06)/.28):0;
 const round=sat(ramp((delta('purse')-.13)/.52)*.82+narrow*.57-smile*.39);
 return {yaw:clamp(delta('yaw')*2.25),pitch:clamp(delta('pitch')*3.1),roll:clamp(delta('roll')*2.55),
  eyeR:blink(s.eyeR),eyeL:blink(s.eyeL),gazeX:clamp(delta('gazeX')*1.4),gazeY:clamp(delta('gazeY')*1.05),
  jaw:sat(aperture*gain),smile,brow:clamp(delta('brow')),wind:.68,round,
  grin:sat(.65*smile+.46*spread+.78*s.stretch-round),focus:ramp((s.frown-.09)*4.8)};
}
