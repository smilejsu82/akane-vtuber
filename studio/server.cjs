'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const host='127.0.0.1',port=18544,origin='http://'+host+':'+port;
const types={'html':'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',task:'application/octet-stream',png:'image/png',json:'application/json'};
const listeners=new Set();
const server=http.createServer((req,res)=>{
 const end=(n=404,t='')=>{res.writeHead(n);res.end(t)};
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
 res.setHeader('Cache-Control','no-store');
 if(req.headers.host!==host+':'+port||req.headers.origin&&req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site'&&req.headers['sec-fetch-mode']!=='navigate')return end(403);
 const url=req.url.split('?')[0];
 if(req.method==='POST'&&url==='/motion'){
  if(req.headers.origin!==origin||req.headers['content-type']!=='application/json'||!(Number(req.headers['content-length'])<=512))return end(403);
  let body='';req.on('data',d=>{body+=d});
  req.on('end',()=>{
   try{
    const a=JSON.parse(body);
    if(!Array.isArray(a)||a.length!==15||!a.every(n=>typeof n==='number'&&Math.abs(n)<=1))return end(400);
    for(const r of listeners)if(r.writableLength<2048)r.write('data: '+JSON.stringify(a)+'\n\n');
    end(200,String(listeners.size))
   }catch{end(400)}
  });return;
 }
 if(req.method!=='GET')return end(405);
 if(url==='/stream'){
  res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'});
  res.write('retry: 1000\n\n');listeners.add(res);res.on('close',()=>listeners.delete(res));return;
 }
 if(url==='/hello')return end(200,'Akane-Harukaze');
 const file=url==='/'?'/index.html':url==='/overlay'?'/overlay.html':url;
 const asset=/^\/rig\/(?:manifest\.json|[a-zA-Z0-9_]+\.png)$/.test(file);
 if(!asset&&!/^\/(?:index\.html|overlay\.html|(?:render|motion|app|overlay)\.js|logo\.png|vendor\/(?:face_landmarker\.task|vision_bundle\.mjs|wasm\/vision_wasm_(?:nosimd_)?internal\.(?:js|wasm)))$/.test(file))return end();
 const filename=path.join(__dirname,asset?'..':'.',file);
 fs.stat(filename,(err,s)=>{
  if(err||!s.isFile())return end();
  res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Content-Length':s.size});
  fs.createReadStream(filename).on('error',()=>res.destroy()).pipe(res)
 });
});
const ja=!/^ko/i.test(process.env.LANG||'');
function launch(){
 console.log((ja?'アカネの配信スタジオ  ':'아카네 방송실  ')+origin+'\nOBS  '+origin+'/overlay');
 if(process.argv.includes('--open')&&process.platform==='darwin'){
  const chrome=require('node:child_process').spawn('open',['-a','Google Chrome',origin],{stdio:'ignore',detached:true});
  chrome.on('error',()=>console.error(origin));chrome.unref()
 }
}
server.on('error',async e=>{
 if(e.code==='EADDRINUSE'&&await fetch(origin+'/hello',{signal:AbortSignal.timeout(1200)}).then(r=>r.text()).catch(()=>'')==='Akane-Harukaze'){launch();return}
 console.error(ja?'起動できませんでした。':'아카네 실행 실패',e.message);process.exitCode=1
});
server.listen(port,host,async()=>{
 if(!process.argv.includes('--offline')){
  try{await require('./camera-files.cjs')()}
  catch(e){console.warn(e.message,ja?'カメラの準備ができません。無音デモとマイクは使えます。':'카메라 준비 실패. 마이크와 무음 시연은 사용할 수 있어요.')}
 }
 launch();
 console.log(ja?'このウィンドウを開いたままにしてください。終了するには Control + C を押します。':'이 창을 열어 두세요. 방송이 끝나면 Control + C로 종료해 주세요.')
});
