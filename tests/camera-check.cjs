// Offline, synthetic inputs only. No permission requests, media or OBS traffic.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const studio=process.argv[2]||path.resolve(__dirname,'../studio');
const motion=fs.readFileSync(path.join(studio,'motion.js'));
function input({yaw=0,pitch=0,roll=0,gap=.004,width=.56,jaw=.03,smile=0,purse=0,ratio=4/3,span=.22}={}){
 const c=Math.cos,s=Math.sin,points=[];
 function at(i,x,y,z=0){
  points[i]={x:.5+span*(x*c(roll)+y*s(roll)),y:.4+span*ratio*(y*c(roll)-x*s(roll)),z:span*z}
 }
 function sides(i,j,w,y){
  at(i,-w*.5*c(yaw),y,-w*.5*s(yaw));at(j,w*.5*c(yaw),y,w*.5*s(yaw));
 }
 sides(33,263,1,0);sides(61,291,width,.6);
 for(const [a,b,x] of [[13,14,0],[82,87,-.08],[312,317,.08]]){
  at(a,x,.6);at(b,x,.6+gap*c(pitch))
 }
 const b={jawOpen:jaw,mouthSmileLeft:smile,mouthSmileRight:smile,mouthPucker:purse};
 const m=[c(roll),s(roll),0,0,-s(roll),c(roll),0,0,-s(yaw)*c(pitch),-s(pitch),c(yaw)*c(pitch),0,0,0,0,1];
 return {faceBlendshapes:[{categories:Object.entries(b).map(([categoryName,score])=>({categoryName,score}))}],
         facialTransformationMatrixes:[{data:m}],faceLandmarks:[points]}
}
(async()=>{
 const {sampleFace,calibrate,track,rest,pack}=await import('data:text/javascript;base64,'+motion.toString('base64'));
 const sample=opts=>sampleFace(input(opts),480*(opts.ratio||4/3),480);
 const neutral=calibrate([sample({}),sample({yaw:.24,gap:.15}),sample({})]);
 const close=(a,b)=>assert(Math.abs(a-b)<1e-5,[a,b].join(' != '));
 let n=0;
 for(const yaw of [-.44,0,.44])for(const roll of [-.35,0,.35])for(const pitch of [-.27,0,.27])
 for(const ratio of [4/3,16/9,9/16])for(const span of [.1,.36]){
  const v={yaw,pitch,roll,ratio,span};
  const p=track(sample({...v,jaw:.72,smile:1}),neutral);
  close(p.yaw,yaw*2.25);close(p.pitch,pitch*3.1);close(p.roll,roll*2.55);close(p.jaw,0);close(p.round,0);
  const j=[.004,.045,.1,.16,.24].map(gap=>track(sample({...v,gap,jaw:.25}),neutral).jaw);
  assert(j[0]===0&&j[4]>.8&&j.every((x,i)=>!i||x>j[i-1]));
  close(j[2],track(sample({gap:.1,jaw:.25}),neutral).jaw);
  const o=track(sample({...v,purse:.74,width:.41,gap:.1}),neutral);
  assert(o.round>.7&&o.jaw>.25);
  const packed=pack({...rest(0),...o});
  assert(packed.length===15&&packed.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));n++;
 }
 const open=sample({gap:.2,jaw:.55,smile:1,width:.76});
 assert(track(open,calibrate([open])).jaw>.7);
 const posed=sample({yaw:.53,roll:.23,pitch:-.12});close(track(posed,calibrate([posed])).yaw,0);
 assert(track(sample({yaw:.41}),calibrate([posed])).yaw<-.2);
 const slight=sample({gap:.065});close(track(slight,neutral,1.5).jaw,1.5*track(slight,neutral).jaw);
 assert.equal(sampleFace({},640,480),undefined);
 const fallback=input({jaw:.32});delete fallback.faceLandmarks;
 assert(track(sampleFace(fallback,640,480)).jaw>.4);
 console.log('PASS',n,'camera poses, five mouth gaps per pose, smile, rounding, gain, calibration and fallback');
})().catch(e=>{console.error(e);process.exitCode=1});
