
'use strict';
const el=id=>document.getElementById(id);
const stage=el('live');
const strings={
 guide:['사용법','使い方'],
 manual:['아카네 방송실 사용법','アカネの配信スタジオの使い方'],
 dismiss:['닫기','閉じる'],
 tryIt:['1　표정 테스트','1　表情を試す'],
 tryHelp:['무음 시연은 카메라와 마이크를 끄고 아카네를 움직여요. 이 창에서 숫자 1~4로 윙크, 활짝 웃기, 깜짝, 집중 표정을 지을 수 있어요.','「無音デモ」ではカメラとマイクがオフになります。操作画面で数字キーを押すと、1でウインク、2で満面の笑み、3でびっくり、4で真剣な顔になります。'],
 setFace:['2　카메라로 정면 맞추기','2　カメラで正面を合わせる'],
 setHelp:['카메라를 켜고 추적 중이 뜨면 입을 다문 채 정면 맞추기를 누르세요. 입 벌림은 100%, 좌우 회전은 ±15°부터 시작해 보세요. 0°로 맞추면 좌우 회전만 멈춰요.','「カメラをオン」を押し、「トラッキング中」と表示されたら、口を軽く閉じてカメラを見ながら「正面を設定」を押します。「口の開き」は100%、「左右の回転」は±15°が目安です。0°にすると左右の回転だけが止まります。'],
 setObs:['3　OBS 오른쪽 아래에 놓기','3　OBSの右下に配置する'],
 overlayHelp:['OBS 소스에서 ＋ → 브라우저를 추가하고 아래 주소를 입력하세요. 너비 1454, 높이 1334로 지정하세요.','OBSの「ソース」で「＋」→「ブラウザ」を選び、次のURLを入力します。幅は1454、高さは1334に設定します。'],
 placeHelp:['게임보다 위에 두고 비율을 유지해 오른쪽 아래로 옮기세요. 1920 × 1080 화면에서는 490 × 450 정도가 좋아요. 방송실 창은 하나만 열어 두세요.','ゲームより上のレイヤーに置き、縦横比を保って右下に移動します。1920 × 1080の画面なら表示サイズは約490 × 450です。操作画面は一つだけ開いたままにします。'],
 useMic:['4　마이크와 방송 음성','4　マイクと配信の音声'],
 useMicHelp:['카메라를 끈 상태에서 마이크를 켜면 목소리에 맞춰 입이 움직여요. 평소 말할 때 막대가 노란 선을 넘도록 감도를 맞추세요. 실제 목소리는 OBS의 오디오 입력에서 따로 설정하세요.','カメラをオフにして「マイクをオン」を押すと、声の大きさで口が動きます。普段の声でメーターが黄色い線を越えるよう「感度」を調整します。声を配信に乗せるには、OBSでマイクの音声入力も設定してください。'],
 faq:['연결이 안 되거나 움직임이 멈출 때','接続できない、動きが止まるとき'],
 faqText:['터미널 창을 열어 두고 Chrome과 시스템의 장치 권한을 확인하세요. OBS 주소 끝이 /overlay인지 확인하고 방송실 창을 최소화하지 마세요. 종료할 때는 장치를 끄고 터미널에서 Control + C를 누르세요.','ターミナルを開いたままにし、ChromeとOSのカメラ・マイクの使用許可を確認します。OBSのURLの末尾は /overlay です。操作画面を最小化せず、見える位置に置きます。終了時はカメラとマイクをオフにして、ターミナルで Control + C を押します。'],
 ai:['Claude·Codex용 일본어 프롬프트','Claude・Codexに設定を依頼する'],
 aiHelp:['이 폴더를 열 수 있는 에이전트에 붙여넣으세요. 설정과 OBS 미리보기까지 요청하며 녹화와 송출은 시작하지 않아요.','展開したフォルダを開けるエージェントに、下の文章を貼り付けます。OBSのプレビュー確認までを依頼し、配信や録画は開始しません。'],
 copyPrompt:['일본어 프롬프트 복사','プロンプトをコピー'],
 selectPrompt:['선택한 글을 복사하세요','選択した文章をコピーしてください'],
 title:["아카네 방송실 · 하루카제","アカネの配信スタジオ · 春風"],
 name:["아카네 방송실","アカネの配信スタジオ"],
 logo:["요괴 코이코이","妖怪こいこい"],
 language:["언어 선택","表示言語"],
 green:["초록 배경","グリーンバック"],
 greenHelp:["Esc 또는 화면 클릭으로 돌아오기","Escキーか画面のクリックで戻ります"],
 art:["아카네 상반신과 표정","アカネの上半身と表情"],
 loading:["아카네를 불러오고 있어요…","アカネを読み込んでいます…"],
 video:["얼굴 추적","顔トラッキング"],
 cameraIdle:["카메라 꺼짐","カメラオフ"],
 startCamera:["카메라 켜기","カメラをオン"],
 stopCamera:["카메라 끄기","カメラをオフ"],
 center:["정면 맞추기","正面を設定"],
 mouth:["입 벌림","口の開き"],
 turn:["좌우 회전","左右の回転"],
 angle:["좌우 각각 {n}도","左右それぞれ{n}度"],
 fixed:["좌우 고정","左右の回転なし"],
 turnHelp:["정면을 기준으로 한쪽씩 돌아가는 최대 각도예요. 0°로 맞추면 좌우 회전이 멈춰요.","正面から左右それぞれに振り向ける最大角度です。0°にすると左右の回転が止まります。"],
 faceHelp:["입을 가볍게 다물고 정면을 보며 ‘정면 맞추기’를 눌러주세요.","口を軽く閉じてカメラをまっすぐ見ながら「正面を設定」を押してください。"],
 voice:["목소리 반응","リップシンク"],
 micEnable:["마이크 켜기","マイクをオン"],
 micDisable:["마이크 끄기","マイクをオフ"],
 cancelMic:["요청 취소","キャンセル"],
 stopDemo:["시연 정지","デモを停止"],
 startDemo:["무음 시연","無音デモ"],
 micActive:["마이크 사용 중","マイク使用中"],
 micPending:["권한 확인 중","許可を確認中"],
 demoActive:["무음 시연 중","無音デモ再生中"],
 micIdle:["마이크 꺼짐","マイクオフ"],
 sense:["감도","感度"],
 voiceHelp:["카메라가 켜져 있으면 입술을 따라가요. 카메라를 끄면 마이크 음량에 맞춰 입을 움직여요.","カメラがオンのときは唇の動きに、オフのときはマイクの音量に合わせて口が動きます。"],
 expression:["표정","表情"],
 wink:["윙크","ウインク"],
 laugh:["활짝 웃기","満面の笑み"],
 surprise:["깜짝","びっくり"],
 focus:["집중","真剣な顔"],
 obs:["OBS 투명 배경","OBS用の透過背景"],
 connecting:["연결 대기","接続待ち"],
 connected:["연결됨","接続済み"],
 serverError:["서버 확인 필요","サーバーを確認"],
 copy:["주소 복사","URLをコピー"],
 copied:["복사 완료","コピーしました"],
 selected:["주소 선택됨","URLを選択しました"],
 obsHelp:["OBS 브라우저 소스에 이 주소를 넣고 크기를 1454 × 1334로 설정하세요. 방송 중엔 이 창을 열어 두세요.","OBSの「ブラウザ」ソースにこのURLを貼り付け、幅を1454、高さを1334に設定します。配信中はこのウィンドウを開いたままにしてください。"],
 privacy:["영상과 음성은 이 기기에서만 처리해요. 초록 배경에서는 Esc를 누르면 돌아와요.","映像と音声はこの端末内でのみ処理されます。グリーンバックから戻るにはEscキーを押してください。"],
 micUnsupported:["Chrome에서 이 파일을 열고 마이크 사용을 허용해 주세요.","Chromeでこのページを開き、マイクの使用を許可してください。"],
 micLost:["마이크 연결이 끊겼어요. 다시 연결한 뒤 마이크를 켜주세요.","マイクの接続が切れました。つなぎ直してからマイクをオンにしてください。"],
 micMissing:["마이크를 연결하고 다시 켜주세요.","マイクを接続してから、もう一度オンにしてください。"],
 micError:["Chrome과 운영체제의 마이크 권한을 확인한 뒤 다시 켜주세요.","ChromeとOSでマイクの使用が許可されているか確認してから、もう一度オンにしてください。"],
 starting:["준비 중","準備中"],
 camLost:["카메라 연결이 끊겼어요.","カメラの接続が切れました。"],
 finding:["얼굴 찾는 중","顔を検出中"],
 tracking:["추적 중","トラッキング中"],
 centered:["정면 설정됨","正面を設定しました"],
 modelError:["얼굴 추적 파일을 확인한 뒤 다시 켜주세요.","顔トラッキング用のファイルを確認してから、もう一度カメラをオンにしてください。"],
 camError:["카메라 연결과 Chrome의 카메라 권한을 확인해 주세요.","カメラの接続とChromeのカメラ使用許可を確認してください。"],
 camRestart:["카메라를 껐다가 다시 켜주세요.","カメラをオフにしてから、もう一度オンにしてください。"],
 graphicsError:["아카네를 표시하지 못했어요. Chrome의 그래픽 가속과 로컬 서버 연결을 확인해 주세요.","アカネを表示できません。Chromeのグラフィックアクセラレーションとローカルサーバーへの接続を確認してください。"]
};
const langKey='akane.harukaze.language';
const supported=s=>s==='ko'||s==='ja';
const param=new URL(location.href).searchParams.get('lang');
let locale=navigator.language?.toLowerCase().startsWith('ja')?'ja':'ko';
try{const prev=localStorage.getItem(langKey);if(supported(prev))locale=prev}catch{}
if(supported(param))locale=param;
function tr(key){return strings[key][locale==='ja'?1:0]}
function message(node,key){
 if(node.dataset.msg!==key)node.dataset.msg=key;
 const t=tr(key);if(node.textContent!==t)node.textContent=t
}
function localize(){
 document.documentElement.lang=locale;
 document.title=tr('title');
 el('studioLogo').alt=tr('logo');
 const src=locale==='ja'?'/rig/StudioLogoJA.png':'/logo.png';
 el('studioLogo').src=src;document.querySelector('link[rel=icon]').href=src;
 el('chroma').title=tr('greenHelp');
 el('languages').setAttribute('aria-label',tr('language'));
 stage.setAttribute('aria-label',tr('art'));
 document.querySelector('label[for=turnLimit]').title=tr('turnHelp');
 for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===locale));
 for(const node of document.querySelectorAll('[data-msg]'))message(node,node.dataset.msg);
 for(const el of document.querySelectorAll('#guide details'))el.open=false;
}
for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>{
 locale=b.dataset.lang;try{localStorage.setItem(langKey,locale)}catch{}
 const u=new URL(location.href);
 if(u.searchParams.has('lang')){u.searchParams.set('lang',locale);history.replaceState(null,'',u)}
 localize();showTurn();
};
localize();
const less=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode=less?'idle':'demo',audio,stream,source,analyser,samples,token=0;
let surprise=-1,focusEnd=-1;
let power=0,level=0,cut=0,blink=performance.now()+2400,wink=-1,laugh=-1,last=0,begin=performance.now();
const clamp=x=>Math.max(0,Math.min(1,x));
function controls(){
 el('mic').setAttribute('aria-pressed',mode==='mic');
 message(el('mic').querySelector('span'),mode==='mic'?'micDisable':mode==='pending'?'cancelMic':'micEnable');
 el('demo').setAttribute('aria-pressed',mode==='demo');
 message(el('demo'),mode==='demo'?'stopDemo':'startDemo');
 message(el('status'),({mic:'micActive',pending:'micPending',demo:'demoActive',idle:'micIdle'})[mode]);
}
function stop(){
 token++; if(stream)stream.getTracks().forEach(t=>t.stop());
 if(source)source.disconnect();
 if(audio)audio.close().catch(()=>{});
 stream=source=audio=analyser=samples=null;power=level=0;mode='idle';controls();
 el('problem').hidden=true;
}
function fail(t){stop();message(el('problem'),t);el('problem').hidden=false}
el('mic').onclick=async()=>{
 if(mode==='mic'||mode==='pending')return stop();
 stop();mode='pending';controls();const key=token;
 try{
  if(!navigator.mediaDevices?.getUserMedia)return fail('micUnsupported');
  audio=new AudioContext();await audio.resume();if(token!==key)return;
  const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
  if(token!==key){s.getTracks().forEach(t=>t.stop());return}
  stream=s;source=audio.createMediaStreamSource(s);analyser=audio.createAnalyser();
  analyser.fftSize=1024;samples=new Float32Array(1024);source.connect(analyser);
  s.getAudioTracks()[0].onended=()=>{if(token===key)fail('micLost')};
  mode='mic';controls();
 }catch(e){if(token===key)fail(e.name==='NotFoundError'?'micMissing':'micError')}
};
el('demo').onclick=()=>{haltCamera();const start=mode!=='demo';stop();if(start){mode='demo';begin=performance.now();controls()}};
function sensitivity(){
 const value=+el('sens').value;el('gain').value=value;
 cut=-16-.48*value;el('gate').style.left=((cut+72)/72*100)+'%';
}
el('sens').oninput=sensitivity;
el('wink').onclick=()=>{surprise=focusEnd=-1;wink=performance.now()+680;laugh=-1;blink=wink+2100};
el('laugh').onclick=()=>{surprise=focusEnd=-1;laugh=performance.now()+1220;wink=-1;blink=laugh+2750};
el('surprise').onclick=()=>{wink=laugh=focusEnd=-1;surprise=performance.now()+1120};
el('focus').onclick=()=>{wink=laugh=surprise=-1;focusEnd=performance.now()+1750};
function capture(on){document.body.classList.toggle('capture',on);if(!on)el('chroma').focus({preventScroll:true})}
el('chroma').onclick=()=>{el('chroma').blur();capture(true)};
stage.onclick=()=>{if(document.body.classList.contains('capture'))capture(false)};
addEventListener('keydown',e=>{
 if(el('guide').open)return;
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape')capture(false);
 if(e.key==='1')el('wink').click();
 if(e.key==='2')el('laugh').click();
 if(e.key==='3')el('surprise').click();
 if(e.key==='4')el('focus').click();
});
addEventListener('pagehide',stop);
sensitivity();controls();
function measure(now){
 if(mode==='demo'){
  const s=(now-begin)/1000%5.1;
  const env=s<1.36||s>1.8&&s<2.65||s>3.05&&s<4.5?1:0;
  return env*(.18+.82*Math.pow(.5+.5*Math.sin(s*20+.9*Math.sin(11*s)),1.5));
 }
 if(mode!=='mic')return 0;
 analyser.getFloatTimeDomainData(samples);
 let v=0;for(let i=0;i<samples.length;i++)v+=samples[i]*samples[i];
 const db=10*Math.log10(Math.max(1e-9,v/samples.length));power=clamp((db+72)/72);
 return db<cut?0:.16+.84*clamp((db-cut)/22);
}
import {createRig,defaultTurn,maxTurn} from './render.js';
import {rest,sampleFace,calibrate,track,pack,demo,clamp as unit} from './motion.js';
let cam=null,face,session=0,camOn=false,inference=0,seen=-2000,neutral={},latest,filtered={},lastVideoTime=-1;
let recent=[],confirmedUntil=0,lipGain=1;
el('lipSens').oninput=()=>{
 lipGain=+el('lipSens').value/100;
 el('lipGain').value=el('lipSens').value+'%';
};
el('lipSens').oninput();
const turnInput=el('turnLimit'),turnKey='akane.harukaze.turnDegrees';
turnInput.max=maxTurn;
let turnLimit=defaultTurn;
try{
 const saved=localStorage.getItem(turnKey);
 if(saved!==null && /^\d+$/.test(saved) && +saved<=maxTurn)turnLimit=+saved;
}catch{}
turnInput.value=turnLimit;
function showTurn(){
 turnLimit=Number(turnInput.value);
 el('turnValue').value=turnLimit?'±'+turnLimit+'°':'0°';
 turnInput.setAttribute('aria-valuetext',turnLimit?tr('angle').replace('{n}',turnLimit):tr('fixed'))
}
showTurn();turnInput.oninput=showTurn;
turnInput.onchange=()=>{try{localStorage.setItem(turnKey,turnInput.value)}catch{}};
const vid=document.createElement('video');vid.muted=true;vid.playsInline=true;
function cameraText(t){
 message(el('camStatus'),t);
 el('cam').setAttribute('aria-pressed',camOn);
 message(el('cam').querySelector('span'),camOn?'stopCamera':'startCamera');
}
function haltCamera(){
 session++;camOn=false;cam?.getTracks().forEach(t=>t.stop());cam=null;
 vid.srcObject=null;neutral={};latest=null;filtered={};seen=-2000;recent=[];confirmedUntil=0;lastVideoTime=-1;inference=0;
 el('zero').disabled=true;cameraText('cameraIdle');el('camError').hidden=true
}
function camFailure(msg){haltCamera();el('camError').hidden=false;message(el('camError'),msg)}
el('cam').onclick=async()=>{
 if(camOn)return haltCamera();
 if(mode==='demo')stop();
 camOn=true;el('camError').hidden=true;cameraText('starting');const key=++session;
 try{
  const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}});
  if(key!==session){s.getTracks().forEach(t=>t.stop());return}
  cam=s;vid.srcObject=s;
  s.getVideoTracks()[0].onended=()=>{if(key===session)camFailure('camLost')};
  await vid.play();if(key!==session)return;
  if(!face){
   const {FaceLandmarker,FilesetResolver}=await import('/vendor/vision_bundle.mjs');
   const wasm=await FilesetResolver.forVisionTasks('/vendor/wasm');
   const model=await FaceLandmarker.createFromOptions(wasm,{baseOptions:{modelAssetPath:'/vendor/face_landmarker.task',delegate:'CPU'},numFaces:1,runningMode:'VIDEO',outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true});
   if(key!==session){model.close();return}
   face=model
  }
  cameraText('finding')
 }catch(e){if(key===session){console.error(e);camFailure(cam?'modelError':'camError')}}
};
el('zero').onclick=()=>{
 if(!latest||!recent.length)return;
 neutral=calibrate(recent.map(frame=>frame.s));
 confirmedUntil=performance.now()+850;cameraText('centered');
};
addEventListener('pagehide',()=>{haltCamera();face?.close();face=null});
const url=location.origin+'/overlay';el('obsURL').textContent=url;
el('guideURL').textContent=url;
const guide=el('guide');
el('openGuide').onclick=()=>{guide.showModal();guide.scrollTop=0};
el('dismiss').onclick=()=>guide.close();
let promptTimer;
el('copyPrompt').onclick=async()=>{
 const prompt=el('prompt'),button=el('copyPrompt');
 try{await navigator.clipboard.writeText(prompt.value);message(button,'copied')}
 catch{prompt.focus();prompt.select();message(button,'selectPrompt')}
 clearTimeout(promptTimer);promptTimer=setTimeout(()=>message(button,'copyPrompt'),2200);
};
let timer;
el('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(url);message(el('copy'),'copied')}
 catch{getSelection().selectAllChildren(el('obsURL'));message(el('copy'),'selected')}
 clearTimeout(timer);timer=setTimeout(()=>message(el('copy'),'copy'),1750)
};
let busy=false,next=0;
function send(s,now){
 if(busy||now<next)return;
 busy=true;next=now+31;
 fetch('/motion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pack(s)),signal:AbortSignal.timeout(800)})
 .then(async r=>{if(!r.ok)throw Error(r.status);const n=+(await r.text());const t=n>0?'connected':'connecting';message(el('obsState'),t);if(!n)next=now+480})
 .catch(()=>message(el('obsState'),'serverError')).finally(()=>busy=false)
}
const start=async()=>{
 const rig=await createRig(stage);el('wait').hidden=true;stage.dataset.parts=rig.count;
 let prev=0;
 function frame(now){
  const sec=now/1000,dt=Math.min(.08,(now-prev)/1000);prev=now;
  if(face&&cam&&vid.readyState>=2&&now-inference>=22&&vid.currentTime!==lastVideoTime){
   inference=now;lastVideoTime=vid.currentTime;
   try{
    const fresh=sampleFace(face.detectForVideo(vid,performance.now()),vid.videoWidth,vid.videoHeight);
    if(fresh){
     seen=now;latest=fresh;
     recent=recent.filter(f=>now-f.t<260);recent.push({t:now,s:fresh});
    }
   }catch(e){console.error(e);camFailure('camRestart')}
  }
  if(camOn&&face&&cam){
   if(now-seen>235){latest=null;recent=[]}
   el('zero').disabled=!latest;
   const status=latest?(now<confirmedUntil?'centered':'tracking'):'finding';
   if(el('camStatus').dataset.msg!==status)cameraText(status);
  }
  const pose=rest(sec);let sample=measure(now);
  if(mode==='demo'){
   const t=(now-begin)/1000;
   Object.assign(pose,demo(t));sample=Math.max(sample,pose.smile*.91)*(1-pose.focus);
  }
  if(mode!=='demo'&&camOn){
   const target=latest?track(latest,neutral,lipGain):pose;
   for(const k of Object.keys(pose)){
    if(k==='breath')continue;
    const v=target[k],prev=filtered[k]??pose[k];
    // Mouth cels already have damping in the renderer. Don't queue speech
    // behind the stronger stabilization used for the eyes and head.
    const rapid=['jaw','round','grin','focus'].includes(k);
    const rate=k.startsWith('eye')?52:k.startsWith('gaze')?14:22+20*clamp(Math.abs(v-prev)*4);
    pose[k]=filtered[k]=rapid?v:prev+(v-prev)*(1-Math.exp(-dt*rate));
   }
  }
  if(!camOn&&mode!=='demo'&&!less){
   pose.roll=.065*Math.sin(sec*1.31);pose.pitch=.046*Math.sin(sec*2.27);pose.gazeX=.12*Math.sin(sec*1.2)
  }
  if(mode==='demo'||(mode==='mic'&&!camOn))pose.jaw=sample;
  if(mode==='mic'&&!camOn){pose.pitch+=sample*.083;pose.brow+=.18*sample}
  if(less&&mode==='idle'&&!camOn){pose.breath=0;pose.wind=0;pose.eyeR=pose.eyeL=0}
  if(Math.max(wink,laugh,focusEnd,surprise)>now){pose.focus=pose.round=pose.grin=0}
  const pulse=(end,len)=>clamp(Math.min(end-now,now-end+len)/105);
  if(now<wink){let k=pulse(wink,680);pose.eyeR=k;pose.eyeL=0;pose.roll+=.35*k;pose.brow+=.42*k;pose.smile=k}
  if(now<surprise){const k=pulse(surprise,1120);pose.eyeR=pose.eyeL=0;pose.round=k;pose.jaw=k*.78;pose.pitch=-k*.51;pose.brow=k;pose.yaw*=.32}
  if(now<focusEnd){const k=pulse(focusEnd,1750);pose.focus=k;pose.brow=-k*.43;pose.pitch=k*.4;pose.gazeY=k*.5;pose.gazeX=k*-.4;pose.eyeR=pose.eyeL=.09*k;if(mode==='demo')pose.jaw=0}
  if(now<laugh){const k=pulse(laugh,1220);pose.eyeR=pose.eyeL=k;pose.jaw=k*(.9+.08*Math.sin(sec*18));pose.roll-=.28*k;pose.pitch-=.28*k;pose.smile=k}
  for(const k in pose)pose[k]=unit(pose[k]);
  level+=(power-level)*.4;el('signal').style.transform='scaleX('+(mode==='demo'?sample:level)+')';
  const mapped=rig.draw(pose,sec,dt,turnLimit);
  send(mapped,now);requestAnimationFrame(frame)
 }
 begin=performance.now();requestAnimationFrame(frame)
};
const openHelp=new URL(location.href).searchParams.get('guide');
if(openHelp==='1'||openHelp==='agent'){
 // A direct guide link can be opened during a broadcast without driving the avatar.
 guide.addEventListener('close',()=>{const u=new URL(location.href);u.searchParams.delete('guide');history.replaceState(null,'',u);loadStudio()},{once:true});
 el('openGuide').click();
 if(openHelp==='agent'){el('agent').open=true;el('agent').scrollIntoView({block:'end'})}
}else loadStudio();
function loadStudio(){start().catch(e=>{console.error(e);message(el('wait'),'graphicsError')})}
