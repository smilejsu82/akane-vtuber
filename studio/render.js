// One offscreen sheet reused by the head, hair and ornaments. Contact shadows
// multiply only the underlying RGB. No black matte on a transparent OBS feed.
function makeLightPass(gl){
 const surface=gl.createTexture(),fbo=gl.createFramebuffer(),depth=gl.createRenderbuffer();
 const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 gl.bindTexture(gl.TEXTURE_2D,surface);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,surface,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('contact shadow target');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const blit=gl.createProgram();
 gl.attachShader(blit,compile(gl,gl.VERTEX_SHADER,`#version 300 es
 void main(){
  vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(p*2.-1.,0.,1.);
 }`));
 gl.attachShader(blit,compile(gl,gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D layer;
 uniform vec4 light;
 out vec4 color;
 void main(){
  vec2 pixel=1./vec2(textureSize(layer,0)),uv=gl_FragCoord.xy*pixel;
  vec4 paint=texture(layer,uv);
  if(light.w==0.){color=paint;return;}
  if(paint.a>.998)discard;
  vec2 p=uv+light.xy*pixel,d=light.z*pixel;
  float a0=texture(layer,uv+light.xy*pixel*.27).a;
  float a=texture(layer,p).a*2.;
  a+=texture(layer,p+vec2(.87,.5)*d).a+texture(layer,p-vec2(.87,.5)*d).a;
  a+=texture(layer,p+vec2(-.5,.87)*d).a+texture(layer,p-vec2(-.5,.87)*d).a;
  float shade=light.w*(.38*a0+.62*a/6.);
  color=vec4(shade*vec3(.21,.63,.46),0.);
 }`));
 gl.linkProgram(blit);if(!gl.getProgramParameter(blit,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(blit));
 const light=gl.getUniformLocation(blit,'light');
 return {
  start(){gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.clear(gl.COLOR_BUFFER_BIT)},
  finish(x,y,r,k,rect){
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(blit);gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,surface);
   gl.enable(gl.SCISSOR_TEST);gl.scissor(...rect);
   gl.uniform4f(light,x,y,r,k);
   gl.blendFuncSeparate(gl.ZERO,gl.ONE_MINUS_SRC_COLOR,gl.ZERO,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.uniform4f(light,0,0,0,0);
   gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.disable(gl.SCISSOR_TEST);
  }
 };
}

// Facial rings measured against the neutral paint. Each row stores height, the
// two cheek contours, depth on the midline, and the front-to-temple radius.
// Longitude runs behind both ears so the revealed cheek has its own surface.
const skullSections=[
 [226,522,732,45,66],[250,512,753,79,86],[300,490,799,121,118],
 [335,474,829,142,141],[360,466,845,153,150],[380,471,843,160,154],
 [400,475,841,166,157],[420,477,839,170,158],[450,480,836,173,155],
 [470,482,834,171,152],[490,483,831,169,148],[510,486,827,169,145],
 [530,491,822,171,142],[550,497,817,174,138],[570,502,813,176,135],
 [590,508,808,173,130],[610,514,803,171,123],[625,520,798,169,116],
 [640,528,790,166,110],[650,535,783,163,104],[660,544,774,160,97],
 [670,554,765,158,90],[680,565,754,156,80],[690,578,741,154,70],
 [700,593,728,153,58],[710,610,713,151,46],[720,628,696,148,31],
 [725,638,688,146,23],[730,649,678,144,14],[732,654,674,143,10],
 [733,658,671,142,7],[734,664,664.1,141,0.05]
];
function skullGeometry(gl){
 const v=[],ix=[],cols=124,steps=4;
 const point=(i,f,k)=>{
  const a=skullSections[Math.max(i-1,0)],b=skullSections[i],
        c=skullSections[i+1],d=skullSections[Math.min(i+2,skullSections.length-1)];
  const h=c[0]-b[0],s=(c[k]-a[k])*h/(c[0]-a[0]),t=(d[k]-b[k])*h/(d[0]-b[0]);
  return b[k]+f*(s+f*(3*(c[k]-b[k])-2*s-t+f*(2*(b[k]-c[k])+s+t)));
 };
 const mound=(x,y)=>Math.exp(-x*x-y*y);
 const rows=(skullSections.length-1)*steps;
 for(let i=0;i<=rows;++i){
  const j=Math.min(Math.floor(i/steps),skullSections.length-2);
  const [y,l,r,front,radius]=[0,1,2,3,4].map(k=>point(j,i/steps-j,k));
  const rx=(r-l)/2,mid=(l+r)/2;
  for(let k=0;k<=cols;k++){
   const theta=(k/cols-.5)*4.72,ct=Math.cos(theta),st=Math.sin(theta);
   const x=mid+rx*st,u=x-661,ax=Math.abs(u);
   // Nose bridge / tip, cheek pads, recessed sockets, mouth and chin.
   const relief=13*mound(u/22,(y-536)/56)+18*mound(u/21,(y-570)/22)
    +9*mound((ax-94)/58,(y-560)/39)-9*mound((ax-96)/56,(y-501)/29)
    +6*mound(u/53,(y-632)/19)-3*mound(u/53,(y-673)/15)+4*mound(u/52,(y-700)/20);
   const z=front-radius*(1-ct)+relief*Math.max(0,ct);
   v.push(x,y,z,ct,st,mid);
   if(i<rows&&k<cols){
    const n=i*(cols+1)+k;
    ix.push(n,n+1,n+cols+1,n+cols+1,n+1,n+cols+2);
   }
  }
 }
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
 return {vao,count:ix.length};
}
const turnSpace=`
 vec3 headRotate(vec3 pos, vec3 angles){
  vec3 v=pos-vec3(659.,548.,0.);
  float y=angles.x,p=angles.y,r=angles.z;
  v.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*v.xz;
  v.yz=mat2(cos(p),-sin(p),sin(p),cos(p))*v.yz;
  v.y-=146.;
  v.xy=mat2(cos(r),sin(r),-sin(r),cos(r))*v.xy;
  v.y+=146.;
  return v+vec3(659.,548.,0.);
 }
 vec2 projectHead(vec3 v,float z0){
  return (v.xy-vec2(659.,535.))*2050./(2050.+z0-v.z)+vec2(659.,535.);
 }
`;
const skullVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 rest;
layout(location=1) in vec3 arc;
uniform vec4 tilt,expression;
uniform float ink;
out vec2 paint;
out vec3 position,model;
out float temple;
${turnSpace}
void main(){
 vec3 p=rest;
 float jaw=expression.x*smoothstep(595.,733.,p.y);
 float cheeks=expression.y*exp(-pow(abs(p.x-660.)/150.,2.)-pow(abs(p.y-560.)/42.,2.));
 p.y+=jaw*10.-cheeks*4.;
 p.z+=cheeks*4.-jaw*4.;
 p.x+=sign(p.x-660.)*cheeks*2.5;
 model=p;
 vec3 v=headRotate(p,tilt.xyz);
 position=v;
 vec2 q=projectHead(v,p.z);
 q+=ink*(q-vec2(659.+65.*tilt.x,519.))*vec2(.014,.011);
 q.y+=expression.z;
 gl_Position=vec4((q.x+100.)/727.-1.,1.-(q.y+80.)/667.,-v.z/600.,1.);
 // Pull back the baked highlight at the original painted edge. The live rim
 // is generated from the surface normal, including at grazing angles.
 float edge=smoothstep(.69,1.,abs(arc.y))*smoothstep(541.,619.,rest.y);
 float u=mix(rest.x,arc.z+(rest.x-arc.z)*.87,edge);
 paint=vec2((u-406.)/512.,1.-(min(731.,rest.y)-160.)/624.);
 temple=arc.x;
}`;
const skullFragment=`#version 300 es
precision highp float;
uniform sampler2D atlas;
uniform float ink;
uniform vec4 tilt,expression;
in vec2 paint;
in vec3 position,model;
in float temple;
out vec4 outputColor;
void main(){
 if(ink>.5){ outputColor=vec4(.39,.09,.117,1.);return;}
 vec4 texel=texture(atlas,paint);
 vec3 skin=texel.rgb/max(.05,texel.a);
 // The near temple turns into view behind the ear. Do not mirror an eyebrow.
 float edge=(1.-smoothstep(.015,.265,temple))*smoothstep(406.,460.,model.y);
 edge=max(edge,smoothstep(710.,733.,model.y)*(1.-smoothstep(.17,.57,temple)));
 skin=mix(skin,vec3(.993,.793,.746),edge);
 vec3 n=normalize(cross(dFdx(position),dFdy(position)));
 if(n.z<0.)n=-n;
 // Soft cel bands with a warm bounce and fine light on the turning jaw.
 float key=dot(n,normalize(vec3(-.66,-.64,.737)));
 float shade=.47*(1.-smoothstep(-.18,.10,key))+.48*(1.-smoothstep(-.09,.60,key));
 float nose=exp(-pow(abs(model.x-661.)/24.,2.)-pow(abs(model.y-578.)/32.,2.));
 float chin=smoothstep(609.,728.,model.y);
 vec3 tint=mix(vec3(1.),vec3(.926,.674,.697),shade*(.76+.24*chin-.40*nose));
 skin*=tint;
 // Reflected warmth at the turning edge and a small directional nose shadow.
 float under=exp(-pow(abs(model.x-670.)/13.,2.)-pow(abs(model.y-579.)/9.,2.));
 skin*=1.-vec3(.032,.067,.049)*under;
 float highlight=exp(-pow(abs(model.y-550.)/38.,2.)-pow(abs(abs(model.x-658.)-87.)/67.,2.));
 skin+=vec3(.065,.046,.028)*highlight*smoothstep(.23,.65,key);
 float rim=(1.-smoothstep(.05,.54,n.z))*smoothstep(504.,618.,model.y);
 skin+=vec3(.15,.17,.126)*rim;
 outputColor=vec4(skin,1.);
}`;
function makeSkull(gl){
 const mesh=skullGeometry(gl),program=gl.createProgram();
 gl.attachShader(program,compile(gl,gl.VERTEX_SHADER,skullVertex));gl.attachShader(program,compile(gl,gl.FRAGMENT_SHADER,skullFragment));
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const loc=k=>gl.getUniformLocation(program,k);
 const tilt=loc('tilt'),expression=loc('expression'),ink=loc('ink');
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1024,1248,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const buffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('facial paint target');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {
  begin(){gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);gl.viewport(0,0,1024,1248);gl.clear(gl.COLOR_BUFFER_BIT)},
  end(angles,jaw,smile,up,light){
   light.start();gl.viewport(0,0,1454,1334);
   gl.useProgram(program);gl.bindVertexArray(mesh.vao);gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.uniform4fv(tilt,angles);gl.uniform4f(expression,jaw,smile,up,0);
   gl.uniform1f(ink,1);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
   gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.uniform1f(ink,0);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
   gl.disable(gl.DEPTH_TEST);
  }
 };
}

const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec2 a;
uniform vec4 tile, hinge, ctrl, base, face, tilt, tweak, secondary;
out vec2 uv, src;
${turnSpace}
void main(){
 vec2 p=tile.xy+tile.zw*a;
 uv=a;src=p;
 float chest=1.-smoothstep(780.,1255.,p.y);

 float s=clamp((p.y-hinge.y)/max(32.,ctrl.z),0.,1.);
 if(ctrl.z<0.)s=1.;
 float swing=ctrl.x*s+ctrl.y*s*s;
 float bias=sign(hinge.x-657.);
 vec2 axis=p-hinge.xy;
 p+=vec2(tweak.x,tweak.y);
 p+=axis*(tweak.zw-1.);
 // Cut the eye aperture from above. The iris stays round while the lid slides over it.
 if(secondary.x>0.){
  float edge=secondary.y - .00135*pow(abs(p.x-hinge.x),2.);
  if(secondary.x < 1.5)p.y=mix(p.y,edge+(p.y-edge)*.015,secondary.z);
  else if(secondary.x < 2.5){
   float curve=clamp(1.-.00023*(p.x-hinge.x)*(p.x-hinge.x),.06,1.);
   p.y+=secondary.z*(5.+24.*curve);
  }else if(secondary.x<3.5){p.y-=secondary.z*2.;}
 }
 p+=mat2(cos(swing),sin(swing),-sin(swing),cos(swing))*axis-axis;
 // The face paint atlas follows the eyes and lip controls before projection.
 if(face.y==1.){
   if(face.z>.5){
     // Keep the outside lash on the eyelid, shy of the far cheek silhouette.
     float d=sign(hinge.x-659.);
     float farSide=smoothstep(0.,.70,d*tilt.x);
     float lashTip=smoothstep(128.,182.,abs(p.x-659.));
     p.x-=d*(farSide*(22.+5.*lashTip)+lashTip*8.);
   }
   gl_Position=vec4((p.x-406.)/256.-1.,1.-(p.y-160.)/312.,0.,1.);
   return;
 }
 float region=face.y;
 float u=p.x-659.;
 vec3 angles=tilt.xyz;
 float z=0.;
 if(region==2.){
   // The crown is a convex shell, the flyaways, side locks, and forehead
   // curls live on different arcs. The part stays above the nose.
   float dy=(p.y-401.)/300.;
   float side=abs(u);
   float upper=1.-smoothstep(260.,462.,p.y);
   float head=exp(-u*u/59100.-dy*dy*.38);
   float edge=smoothstep(88.,270.,side);
   float lock=face.x;
   float closeSide=smoothstep(.0,.60,-tilt.x*sign(u));
   float farSide=smoothstep(.0,.59,tilt.x*sign(u));
   float temple=smoothstep(375.,560.,p.y);
   z=27.+193.*head+20.*edge*upper-16.*edge*upper*closeSide;
   z-=edge*temple*(49.+33.*closeSide+26.*farSide);
   float behind=closeSide*smoothstep(122.,208.,side)*temple;
   if(lock==1.)z-=18.*behind;
   else if(lock==2.)z-=13.*behind;
   else if(lock==4.)z-=12.*behind;
   if(lock==3.)z-=39.*temple;
   z-=smoothstep(.22,.63,abs(tilt.x))*temple*exp(-u*u/11800.)*25.;
   if(lock==0.||lock==3.){
    float sweep=smoothstep(128.,238.,side)*temple*closeSide;
    z-=14.*sweep;
   }
   if(lock==5.){z+=12.;p.x-=30.*smoothstep(.13,.58,-tilt.x)*(1.-a.x);}
   float tip=1.-smoothstep(590.,1110.,p.y);
   angles*=vec3(tip,tip,.17+.83*tip);
 }else if(region==3.){
   // Curved mask plate and muzzle, separate from cords and tassels.
   float dx=(p.x-452.)/151.,dy=(p.y-245.)/179.;
   float convex=max(0.,1.-dx*dx-dy*dy);
   z=139.+.53*(p.x-430.);
   if(face.x==6.){
     vec2 delta=(p-vec2(375.,303.))/vec2(82.,66.);
     z+=16.*convex+18.*exp(-dot(delta,delta));
   }else{
     z+=21.;
   }
   angles*=vec3(.98,.82,.95);
 }else if(region==4.){
   float fold=sin(a.x*3.14159)*sin(a.y*3.14159);
   z=-84.+30.*fold;
   angles*=vec3(.56,.51,.73);
 }else if(region==5.){
   // The helix is behind the cheek and in front of the swept-back hair.
   z=-26.-.46*(abs(u)-174.)+8.*sin(a.y*3.14159);
 }else if(region==6.){
   z=-106.;
   angles*=vec3(.57,.45,.63)*(1.-smoothstep(375.,1120.,p.y));
 }else if(region==7.){
   // Closed inner hair mass behind both temples, textured from the back locks.
   p=vec2(656.,427.)+(a-.5)*vec2(524.,518.);
   vec2 radial=2.*(a-.5);
   float d=sqrt(max(0.,1.-dot(radial,radial)));
   z=-191.*d;
   uv=vec2(.47,.394)+vec2(radial.x*.114,radial.y*.188);
   angles*=vec3(.0,.0,.94);
 }else{angles=vec3(0.);}
 vec3 rotated=headRotate(vec3(p,z),angles);
 p=projectHead(rotated,z);
 // Perspective can lift the back bow above the top of the canvas at a
 // simultaneous nod and tilt. Its knot stays pinned as the loops compress.
 if(region==4.)p.y+=max(0.,-16.-p.y)*.60;
 // Torso, shoulders, collar, sleeves and neck receive respiration only.
 p.y+=base.y*chest;
 p.x+=ctrl.w*base.z*bias*(1.-smoothstep(880.,1234.,p.y));
 p.y-=ctrl.w*base.z*2.*chest;

 // All joints share an identical lower crop. The stage extends above the bow.
 if(secondary.x<-.5){
  // Shared flow across intersecting locks, stronger motion in the tips.
  float local=smoothstep(475.,1200.,src.y);
  p.x+=secondary.y*local+secondary.z*local*sin(src.x*.007+secondary.w);
  p.y+=sin(secondary.w+src.x*.0095)*local*2.6;
 }
 p.y+=34.*smoothstep(1150.,1254.,src.y);
 float depth=rotated.z;
 if(region==3.)depth+=230.*smoothstep(-.63,-.19,tilt.x);
 gl_Position=vec4((p.x+100.)/727.-1.,1.-(p.y+80.)/667.,-depth/600.,1.);
}`
const fragment=`#version 300 es
precision highp float;
uniform sampler2D tex,mask;
uniform vec4 eye;
uniform vec4 maskrect,secondary,ctrl,face,tilt;
in vec2 uv,src;out vec4 outputColor;
void main(){
 vec4 c=texture(tex,uv);
 if(face.y==2.&&face.x==5.)c*=smoothstep(.019,.13,uv.x);
 if(face.y==5.){
   vec2 t=vec2(mix(uv.x,1.-uv.x,step(src.x,658.)),uv.y);
   // Only the helix comes out of the hair. Feather the edge at the root.
   float enter=smoothstep(.17,.62,-tilt.x*sign(src.x-659.));
   float cut=t.x-1.+enter*.57+.15*(t.y-.5)-.21*exp(-pow(abs(t.y-.18)/.27,2.));
   c*=smoothstep(.01,.068,cut)*smoothstep(.04,.185,t.y)*(1.-smoothstep(.84,.97,t.y));
   c.rgb*=.64+.36*smoothstep(.04,.24,cut);
   c.rgb*=vec3(.946,.823,.862);
 }
 if((face.y==2. || face.y==3.||face.y==5.)&&c.a<.13)discard;
 if(face.y==2. && face.w>.5){
  c*=smoothstep(.018,.176,uv.y);
 }
 if(face.y==6.&&face.x==7.)c*=smoothstep(.018,.165,uv.y);
 if(face.y==7.){
   vec2 radial=(uv-vec2(.47,.394))/vec2(.114,.188);
   c*=1.-smoothstep(.934,.975,length(radial));
   c.rgb*=vec3(.99,.85,.90);
 }
 // The opaque fabric and shoulders in the paint have a slight alpha haze.
 // Seal their interiors so the rear hair cannot shimmer through them.
 if(ctrl.w>.5 && c.a>.9)c*=mix(1.,1./c.a,smoothstep(.90,.98,c.a));
 // Soft occlusion on the neck and the top of the shoulders. The shoulders
 // remain stationary. A rotating and nodding head changes the pool of light.
 if(face.y==0.&&face.x>=8.){
   float d=src.x-660.;
   float shadowX=d-66.*tilt.x-12.-63.*tilt.z;
   float nearChin=exp(-pow(abs(shadowX)/149.,2.)-pow(abs(src.y-745.-tilt.y*146.)/96.,2.));
   float ao=smoothstep(.025,.87,nearChin)*(1.-smoothstep(840.,875.,src.y));
   c.rgb*=1.-ao*vec3(.122,.277,.218);
   if(face.x==8.){
    float rollOff=pow(clamp(abs(abs(d)-302.)/139.,0.,1.),2.);
    c.rgb*=1.-rollOff*vec3(.061,.116,.086);
   }
 }
 // Reflections travel across the locks and lacquer as the surface turns.
 if(face.y==2.||face.y==3.||face.y==4.||face.y==6.){
   vec3 normal=normalize(vec3((src.x-660.)/295.+tilt.x*.89,(src.y-418.)/421.+tilt.y*.83,.87));
   if(face.y==3.&&face.x==6.){
    vec2 cheek=(src-vec2(452.,245.))/vec2(156.,186.);
    normal=normalize(vec3(cheek*vec2(.53,.41)+vec2(tilt.x-.42,tilt.y-.15),.94));
   }

   float light=dot(normal,normalize(vec3(-.66,-.62,.74)));
   float shade=1.-smoothstep(-.11,.50,light);
   float keylight=smoothstep(.6,.96,light);
   float before=1.-smoothstep(620.,1040.,src.y);
   float mat=face.y==3.?.69:.9;
   c.rgb*=1.-mat*shade*vec3(.25,.42,.32)*before;
   c.rgb+=vec3(.076,.043,.026)*c.a*keylight*before;
   if(face.y==3.&&face.x==6.){
    float spec=pow(max(0.,dot(normal,normalize(vec3(-.35,-.36,1.)))),52.);
    c.rgb+=vec3(.124,.125,.123)*spec*c.a;
   }
   // Cool rim on the hair at grazing angles.
   if(face.y==2.||face.y==6.)c.rgb+=c.a*vec3(.13,.053,.042)*smoothstep(.68,1.,abs(normal.x))*before;
   float u=src.x-659.;
   float swept=src.y+u*.17+57.*tilt.x+46.*tilt.y;
   float band=exp(-pow(abs(swept-318.)/68.,2.));
   float fresnel=smoothstep(.12,.65,-tilt.x*sign(u)+.18);
   float rim=band*(.45+fresnel*.55)*smoothstep(.15,.72,c.r);
   float falloff=1.-smoothstep(524.,910.,src.y);
   c.rgb*=1.-.12*falloff*max(0.,tilt.x*sign(u));
   c.rgb+=vec3(.097,.052,.037)*rim*c.a;
   c.rgb=min(c.rgb,vec3(c.a));
 }
 if(eye.x>0.){
  vec2 pos=src+eye.yz;
  float edge=secondary.y-.00135*(pos.x-secondary.w)*(pos.x-secondary.w);
  pos.y=edge+(pos.y-edge)/max(.015,1.-.985*secondary.z);
  vec2 q=(pos-maskrect.xy)/maskrect.zw;
  if(min(q.x,q.y)<0.||max(q.x,q.y)>1.)discard;
  c*=texture(mask,q).a;
 }
 outputColor=c*eye.w;
}`;
const sat=n=>Math.min(1,Math.max(0,n));
function compile(gl,type,source){
 const o=gl.createShader(type);gl.shaderSource(o,source);gl.compileShader(o);
 if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;
}
class Spring{
 constructor(freq,damping){this.k=freq;this.d=damping;this.x=0;this.v=0;}
 step(input,dt){
  let n=Math.max(1,Math.ceil(dt*160)),s=dt/n;
  while(n--){this.v+=((input-this.x)*this.k*this.k-this.v*2*this.k*this.d)*s;this.x+=this.v*s}
  return this.x;
 }
}
// Keep the rig's original coordinate system for hair, highlights, and OBS.
// Only horizontal head rotation has a soft stop. The tangent at rest is
// close to the original gain; the two extrema hit the selected limit.
const yawScale=.653;
export const defaultTurn=15, maxTurn=20;
const turnRange=degrees=>Math.min(maxTurn,Math.max(0,degrees))*Math.PI/(180*yawScale);
export function limitYaw(value,degrees=defaultTurn){
 const cap=turnRange(degrees);
 if(!cap)return 0;
 return cap*(Math.tanh(Math.max(-1,Math.min(1,value))/cap)/Math.tanh(1/cap));
}
export async function createRig(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
 if(!gl)throw Error('WebGL2');
 let scene=await(await fetch('/rig/manifest.json')).json();canvas.width=scene.width;canvas.height=scene.height;
 gl.viewport(0,0,canvas.width,canvas.height);
 const p=gl.createProgram();gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,vertex));gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,fragment));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const U={};for(const k of ['tex','mask','tile','hinge','ctrl','base','face','tilt','tweak','secondary','eye','maskrect'])U[k]=gl.getUniformLocation(p,k);
 gl.uniform1i(U.tex,0);gl.uniform1i(U.mask,1);
 const geo={};function grid(n){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const v=[],id=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const a=i*(n+1)+j;v.push(j/n,i/n);if(i<n&&j<n)id.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(id),gl.STATIC_DRAW);geo[n]=[vao,id.length]
 }
 grid(3);grid(12);grid(28);grid(54);
 const layers=scene.layers,L={};
 const shellKey=a=>a.bone==='mid'||a.name==='RearCore'?7:a.bone==='arm'?8:a.bone==='neck'?9:a.bone==='breath'?10:a.bone==='long'?1:a.bone==='cheek'?2:
  a.bone==='fringe'||a.bone==='tuft'?3:a.bone==='strand'?4:
  a.name==='HairBand'?5:a.bone==='mask'?6:0;
 const skull=makeSkull(gl),light=makeLightPass(gl);
 const dynamics={rear:[7,.82,460],mid:[6.8,.71,390],tail:[5.9,.63,385],fly:[6,.6,358],long:[7.4,.55,500],strand:[9,.64,280],cheek:[12,.64,122],fringe:[10,.68,196],tuft:[12,.71,250],silk:[9,.45,115],cord:[10,.59,98],bead:[10,.61,79],bow:[11,.7,160],bowTail:[7,.62,230],bowMid:[10,.66,230],sleeve:[8,.78,192],cloth:[7,.69,176],hem:[6.4,.62,105],cuffTassel:[10,.55,88],cuffRibbon:[9,.73,152]};
 await Promise.all(layers.map(async(a,j)=>{
  let im=new Image();im.src='/rig/'+a.name+'.png';await im.decode();
  const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
  L[a.name]=Object.assign(a,{tx,j});
  const dy=dynamics[a.bone];if(dy){let k=dy[0]*(1+.035*(a.bias||0)+.013*(j%3));a.root=new Spring(k,dy[1]);a.end=new Spring(k*.79,dy[1]);a.len=dy[2]}
 }));
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,L.WhiteR.tx);gl.activeTexture(gl.TEXTURE0);
 // Ears are attached to the lateral skull between back and front locks.
 const ordered=layers.filter(l=>l.bone!=='ear');
 const ears=layers.filter(l=>l.bone==='ear');
 if(ears.length)ordered.splice(ordered.findIndex(l=>l.bone==='tuft'),0,...ears);
 const seek={},smooth=(k,v,fr,d,dt)=>(seek[k]??=new Spring(fr,d)).step(v,dt);
 // Hysteresis keeps real camera chatter near a threshold from switching cels.
 const active={};function gate(k,v,threshold,margin){
  return active[k]=(v>threshold+(active[k]?-margin:margin))
 }
 const drawMapped=(st,sec,dt,cap=turnRange(maxTurn))=>{
  dt=Math.min(.067,dt);let {yaw,pitch,roll,eyeR,eyeL,gazeX,gazeY,jaw,smile,brow,breath,wind}=st;
  const Y=Math.max(-cap,Math.min(cap,smooth('y',yaw,33,1,dt)));
  const P=smooth('p',pitch,34,.95,dt),R=smooth('r',roll,31,.93,dt);
  const mouth=sat(smooth('m',jaw,106,.98,dt)),breathe=breath*2.1;
  const round=sat(smooth("round",st.round||0,82,.95,dt)),grin=sat(smooth("grin",st.grin||0,75,.95,dt)),focus=sat(smooth("focus",st.focus||0,60,.93,dt));
  const up=-breath*5;
  gl.clear(gl.COLOR_BUFFER_BIT);const angles=[Y*yawScale,P*.226,R*.19,0];gl.uniform4fv(U.tilt,angles);gl.uniform4f(U.base,0,up,breathe,0);
  const flow=smooth('flow',-R*12-Y*10+wind*8*Math.sin(sec*1.44),6.4,.66,dt);
  // Transient inertial motion vanishes when a pose is held. A strand releases
  // faster than a weighted tassel. The costume never inherits a head angle.
  const lag=Y-smooth('lagY',Y,11,.74,dt),tilted=R-smooth('lagR',R,10,.72,dt);
  const swingDriver=R*.17+Y*.014-.21*lag-.17*tilted;
  const osc=sec*1.75, silk1=smooth('s1',-swingDriver+Math.sin(osc)*.028*wind,7.8,.52,dt),
   silk2=smooth('s2',-swingDriver*.78+Math.sin(osc+.57)*.024*wind,9,.52,dt);
  const opening=gate('open',mouth,.041,.016),big=gate('big',mouth,.44,.04);
  const rounded=gate('round',round,.45,.065),oh=gate('o',mouth,.21,.045);
  const wide=gate('grin',grin,.57,.055),frown=gate('focus',focus,.43,.065);
  // Mouth closure takes precedence. Even a smile, frown or pucker cannot force
  // a second ink contour over an open syllable or leave lips open at rest.
  const shape=!opening?(frown?'focus':'lip'):rounded?(oh?'oh':'purse'):
    wide&&mouth<.31?'grin':big?'laugh':'talk';
  // Manifest groups are back-to-front. Composite head before the fringe,
  // then the mask and loose ornaments on top of the moving hair.
  let painting=false,baseDrawn=false,frontHair=false;
  for(const a of ordered){
   let b=a.bone,d=a.bias||0,unit=Number(a.group.slice(0,2)),x=0,y=0,ex=1,ey=1,alpha=1,resp=0,rot=0,angular=0,len=-1;
   if(unit===3&&L.RearCore&&!baseDrawn){
    baseDrawn=true;
    gl.bindVertexArray(geo[28][0]);gl.bindTexture(gl.TEXTURE_2D,L.RearCore.tx);
    gl.uniform4f(U.eye,0,0,0,1);gl.uniform4f(U.face,0,7,0,0);
    gl.uniform4f(U.secondary,0,0,0,0);gl.uniform4f(U.ctrl,0,0,-1,0);
    gl.drawElements(gl.TRIANGLES,geo[28][1],gl.UNSIGNED_SHORT,0);
   }
   if(unit>=6&&!L.Head)continue;
   if(unit===7){skull.begin();painting=true}
   if(unit>12&&painting){
    skull.end(angles,mouth,smile,up,light);
    light.finish(-12.+Y*8.,-30.+P*8.,5.,.63,[340,386,840,822]);
    light.start();frontHair=true;
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);
    gl.useProgram(p);painting=false;
   }
   if(frontHair&&unit===15&&a.name!=='HairBand'){
    gl.disable(gl.DEPTH_TEST);
    light.finish(-9.+Y*6.,-17.+P*6.,3.,.61,[0,0,1454,1334]);
    light.start();gl.useProgram(p);frontHair=false;
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
   }
   let closed=sat(d===-1?eyeR:eyeL);
   let visible=1-sat((closed-.68)/.145);
   let extra=0,aperture=0;
   const wave=(Math.sin(osc*.67+.64*d+.18*a.j)*.7+Math.sin(osc*1.32+.15*a.j)*.3)*wind;
   if(unit>=3&&unit<=5&&b!=='obi')resp=1;
   if(b==='ear'){
    const turn=sat((-Y*d-.28)/.63);
    x=-d*6.;y=4.;ex=.97;ey=.91;
    alpha=turn*turn*(3.-2.*turn);
   }
   if(b==='brow'){y=-brow*11-smile*3+closed*3+4*focus;rot=d*(.065*brow-.17*focus)-smile*.018}
   if(b==='arm'||b==='cuff'){x=d*breath*.46}
   if(b==='lapel'){x=breath*d*.56;y=-.6*breath}
   if(b==='white'||b==='iris'||b==='glint'||b==='upper'||b==='lower'||b==='closed'){
    if(b==='closed'){alpha=1-visible; y=smile*-3}
    else if(b==='upper'){alpha=visible;extra=2}
    else if(b==='lower'){alpha=visible;extra=3}
    else if(b==='white'){alpha=visible;extra=1}
    else {alpha=visible;extra=4;x=gazeX*12+Y*1.5;y=gazeY*5+closed*1.4;if(b==='glint'){x=x*.69-3.*Y;y=y*.6-1.6*P}}
   }
   aperture=closed;
   if(extra!==0&&extra!==3)aperture+=.14*focus-.08*round;
   if(unit===9){
    // One inked contour per frame. Vary jaw height and labial width continuously.
    const interior=b==='teeth'||b==='tongue';
    if((interior?'laugh':b)!==shape)continue;
    if(b==='lip'){ex=1+.09*smile-.54*round;ey=1-mouth*2.2-.44*round}
    if(b==='talk'){ey=.077+mouth*1.38;ex=.83+mouth*.26+.11*smile; y=1.7}
    if(shape==='laugh'){
     ey=.072+.915*mouth;ex=.68+.32*mouth;y=1.7*smile;
     if(interior){y+=(a.y-630)*(ey-1);x=(a.x-662)*(ex-1)}
    }
    if(b==='oh'){ey=.42+mouth*.64;ex=.72+mouth*.34}
    if(b==='purse'){ey=.7+mouth;ex=.86+mouth*.36}
    if(b==='grin'){ey=.34+mouth*1.8}
    if(!rounded&&opening)ex*=1-.46*round;
    else if(rounded&&opening)ex*=1+.89*(1-round);
   }
   if(unit===16||b==='cord'){
    const k=b==='cord'?silk1:d<0?silk1:silk2;
    let start=d<0||b==='cord'?509:528,off=a.y-start;
    x-=Math.sin(k)*off;y+=(Math.cos(k)-1)*off;rot=k;len=-1;
    if(b==='silk'){let target=k*.46+wave*.049;angular=a.end.step(target,dt);len=110;rot=k*1.08}
   }else if(a.root){
    let target=0;len=a.len;
    if(unit===1)target=-R*.003-Y*.002+wave*.014-.034*lag;
    else if(unit===2)target=-R*.009+wave*.019+.036*lag;
    else if(b==='long')target=-swingDriver*.49+wave*.034+.053*lag;
    else if(b==='cheek'||b==='fringe'||b==='tuft'||b==='strand')target=-swingDriver*.18+wave*(b==='strand'?.042:.016)+lag*(b==='strand'?.104:.052);
    else if(unit===5)target=wave*.049;
    else target=wave*.018;
    rot=a.root.step(target,dt);angular=a.end.step(rot*.45,dt);
   }
   if(alpha<.002)continue;
   if(unit===1)gl.uniform4f(U.secondary,-1,flow,wind*7,osc);
   else gl.uniform4f(U.secondary,extra,d===-1?523:521,aperture,a.x);
   const surface=unit===1?6:unit===2?4:unit<=5?0:unit===6?5:unit<=12?1:unit<=14||a.name==='HairBand'?2:3;
   const geoN=surface===2||surface===3?54:extra||unit===9||unit===12?12:(a.w+a.h>1100||a.len>180||surface===2||surface===5)?28:(a.w>160||a.h>120)?12:3;
   gl.bindVertexArray(geo[geoN][0]);gl.bindTexture(gl.TEXTURE_2D,a.tx);
   if(a.mask){const m=L[a.mask];gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,m.tx);gl.activeTexture(gl.TEXTURE0);gl.uniform4f(U.maskrect,m.l,m.t,m.w,m.h)}
   gl.uniform4f(U.eye,a.mask?1:0,x,y,alpha);
   gl.uniform4f(U.tile,a.l,a.t,a.w,a.h);gl.uniform4f(U.hinge,a.x,a.y,0,0);
   gl.uniform4f(U.face,shellKey(a),surface,(unit>=10&&unit<=12)?1:0,b==='long'?1:0);gl.uniform4f(U.ctrl,rot,angular,len,resp);
   gl.uniform4f(U.tweak,x,y,ex,ey);gl.drawElements(gl.TRIANGLES,geo[geoN][1],gl.UNSIGNED_SHORT,0);
  }
  if(L.Head){
   gl.depthMask(true);gl.disable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
   light.finish(-8.,-16.,3.,.68,[0,75,1082,1259]);
   gl.useProgram(p);
  }
 };
 function draw(st,sec,dt,degrees=defaultTurn){
  const mapped={...st,yaw:limitYaw(st.yaw,degrees)};
  drawMapped(mapped,sec,dt,turnRange(degrees));
  return mapped
 }
 return {draw,drawMapped,count:layers.length}
}
