/* X Candy 3.0 — Living Island. Cosmetic scenery and original procedural ambience.
   No collision, movement, inventory or match rules are added or changed here. */
(function(root){'use strict';
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),TAU=Math.PI*2;
 function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
 function plan(core,clear){
  const next=rng(300006),points=[];
  function add(x,z,kind){if(!clear(x,z)||core.height(x,z)<.02||core.coastEdge(x,z)>207)return;const y=core.height(x,z),slope=Math.max(Math.abs(core.height(x+.7,z)-y),Math.abs(core.height(x,z+.7)-y));if(slope>.65||points.some(q=>Math.hypot(q.x-x,q.z-z)<3.7))return;points.push({x,y,z,kind,phase:next()*TAU,seed:Math.floor(next()*1e8)});}
  // Reeds above the waterline, respecting the roads, bridge approaches and landmark footprints.
  for(const channel of [core.riverCenter,core.westRiver])for(let z=-200;z<=200;z+=13){
   for(const side of [-1,1]){const zz=z+(next()-.5)*3,x=channel(zz)+side*(core.riverWidth(zz)+6.5+next()*4);add(x,zz,'reed');}
  }
  // Colorful low candy meadow patches, without placing additional solid objects.
  for(const r of core.regions){if(r.kind==='city'||r.kind==='plaza'||r.kind==='snow'||r.kind==='choco')continue;
   for(let j=0;j<15;j++){const a=next()*TAU,rad=18+next()*39;add(r.x+Math.cos(a)*rad,r.z+Math.sin(a)*rad,'flower');}
  }
  return points.slice(0,190);
 }
 function ambienceMix(core,p,factor=1){
  const river=1-clamp((core.riverDistance(p.x,p.z)-core.riverWidth(p.z))/38);
  const coast=clamp((core.coastEdge(p.x,p.z)-166)/48);
  const falls=1-clamp(Math.hypot(p.x+167,p.z-145)/55);
  const altitude=clamp((p.y||0)/70);
  return {wind:(.22+.36*altitude)*factor,water:Math.max(river*.54,falls*.88,coast*.52)*factor,surf:coast*.55*factor};
 }
 function create(B,scene,cfg){
  const {core,water,sea,fall,clear}=cfg,C=B.Color3;
  let enabled=false,high=false,t=0,lastVisibility=0,animationClock=0,tier={plant:50,mist:85,animateHz:30};
  const nodes=[],plants=[],clouds=[],mists=[];
  function remember(m){m.isPickable=false;m.receiveShadows=false;m.setEnabled(false);nodes.push(m);return m;}
  function texture(name,w,h,painter){const tex=new B.DynamicTexture(name,{width:w,height:h},scene,true);const c=tex.getContext(),im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const rgba=painter((x+.5)/w,(y+.5)/h);let i=(y*w+x)*4;for(let k=0;k<4;k++)im.data[i+k]=rgba[k];}c.putImageData(im,0,0);tex.update();return tex;}
  function matte(name,color,alpha=1){const m=new B.StandardMaterial(name,scene);m.diffuseColor=C.FromHexString(color);m.specularColor=new C(.04,.04,.04);m.alpha=alpha;m.backFaceCulling=false;return m;}
  function alphaSurface(name,tex,alpha){const m=matte(name,'#ffffff',alpha);tex.hasAlpha=true;m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.disableLighting=true;m.emissiveColor=new C(.12,.14,.16);m.disableDepthWrite=true;return m;}
  function dataMesh(name,pos,idx,uv,colors,material){const normals=[];B.VertexData.ComputeNormals(pos,idx,normals);const data=new B.VertexData();Object.assign(data,{positions:pos,indices:idx,normals,uvs:uv});if(colors)data.colors=colors;const m=remember(new B.Mesh(name,scene));data.applyToMesh(m);m.material=material;return m;}
  // Two layers of water detail: soft foam ribbons, and a normal map on High graphics only.
  const foamTex=texture('Living Island soft foam',128,64,(u,v)=>{
   const wave=.5+.10*Math.sin(u*TAU)+.07*Math.sin(3*u*TAU+.8),band=Math.exp(-Math.pow((v-wave)/.15,2));
   const ripple=.5+.5*Math.sin(u*TAU*5+v*9)+.16*Math.sin(u*TAU*11-v*13);
   const edge=Math.sin(Math.PI*v);return [239,253,250,Math.round(255*clamp(band*edge*(.24+.36*ripple)))];
  });foamTex.wrapU=B.Texture.WRAP_ADDRESSMODE;foamTex.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  const seaFoamTex=foamTex.clone(),riverFoam=alphaSurface('Living river foam',foamTex,.72),seaFoam=alphaSurface('Living shoreline surf',seaFoamTex,.64);
  for(const channel of [core.riverCenter,core.westRiver])for(const side of [-1,1]){
   const pos=[],idx=[],uv=[];let prev=-1;
   for(let z=-235;z<=235;z+=2.5){
    if(core.bridges.some(b=>Math.abs(z-b)<11)){prev=-1;continue;}
    const x=channel(z)+side*(core.riverWidth(z)+.45),i=pos.length/3,half=.48+.12*Math.sin(z*.09);
    if(core.height(x,z)>-.20){prev=-1;continue;}
    pos.push(x-half,-.226,z,x+half,-.226,z);uv.push(z/11,0,z/11,1);
    if(prev>=0)idx.push(prev,prev+1,i,prev+1,i+1,i);prev=i;
   }
   if(idx.length)dataMesh('Meandering river foam bank',pos,idx,uv,null,riverFoam);
  }
  // Sample the real coastline rather than covering the terrain with an arbitrary circle.
  const shore=[];
  for(let j=0;j<=128;j++){
   const a=TAU*j/128,dx=Math.cos(a),dz=Math.sin(a);let r=355;
   while(r>160&&core.height(dx*r,dz*r)<-.50)r-=2.4;
   // Keep the foam on the water side of the nearest visible shore.
   shore.push({dx,dz,r:Math.min(355,r+2.0)});
  }
  for(let layer=0;layer<2;layer++){
   const pos=[],idx=[],uv=[];
   for(let i=0;i<shore.length;i++){const q=shore[i],r=q.r+layer*3.3,inner=r-.75,outer=r+1.35;
    pos.push(q.dx*inner,-.495+layer*.004,q.dz*inner,q.dx*outer,-.495+layer*.004,q.dz*outer);uv.push(i*.68,0,i*.68,1);
    if(i){let j=(i-1)*2;idx.push(j,j+1,j+2,j+1,j+3,j+2);}
   }
   dataMesh('Island coastline rolling surf '+layer,pos,idx,uv,null,seaFoam);
  }
  const normal=texture('Water fine ripples',128,128,(u,v)=>{
   const a=.23*Math.cos(TAU*(3*u+7*v)+.9*Math.sin(TAU*2*u))+.17*Math.cos(TAU*(9*u-2*v));
   const b=.26*Math.sin(TAU*(4*u+5*v))+.13*Math.cos(TAU*(2*u-11*v));const n=Math.hypot(a,b,1);
   return [Math.round(127.5+127.5*a/n),Math.round(127.5+127.5*b/n),Math.round(127.5+127.5/n),255];
  });normal.uScale=4;normal.vScale=60;normal.level=.23;
  const seaNormal=normal.clone();seaNormal.uScale=seaNormal.vScale=55;
  const cascadeTex=texture('Frosting Falls flowing water',128,128,(u,v)=>{
   const ripple=.5+.5*Math.sin(TAU*(11*u+.5*Math.sin(TAU*v)+.2*Math.sin(TAU*3*v))), streak=Math.pow(ripple,3), pulse=.5+.5*Math.sin(TAU*(5*v+3*u));
   return [Math.round(125+100*streak),Math.round(192+50*streak),Math.round(215+39*streak),Math.round(195+60*pulse)];
  });cascadeTex.wrapV=B.Texture.WRAP_ADDRESSMODE;cascadeTex.hasAlpha=true;
  if(fall){fall.diffuseTexture=cascadeTex;fall.useAlphaFromDiffuseTexture=true;fall.diffuseColor=C.FromHexString('#dcf7ff');fall.emissiveColor=new C(.09,.15,.17);fall.alpha=.88;}
  // Feathered hand-built cloud silhouettes; animated around the island's horizon.
  function cloudTexture(seed){
   const random=rng(seed),puffs=[];
   for(let j=0;j<9;j++)puffs.push({x:.18+j*.08,y:.46+(random()-.5)*.25,rx:.15+random()*.07,ry:.19+random()*.13});
   const cloud=texture('Living sky cloud '+seed,256,128,(u,v)=>{
    let density=0;for(const p of puffs){const q=((u-p.x)/p.rx)**2+((v-p.y)/p.ry)**2;density=Math.max(density,Math.exp(-q*1.5));}
    const noise=.06*Math.sin(TAU*(7*u+3*v))+.04*Math.sin(TAU*(14*u-6*v))+.035*Math.cos(TAU*(25*u+17*v));
    const envelope=clamp(Math.min(u,1-u)*15)*clamp(Math.min(v,1-v)*12);
    let a=clamp((density-.095+noise)*1.28)*envelope; a=a*a*(3-2*a);
    const shade=clamp((v-.15)/.75),light=245-23*shade;return [light,light+4,light+9,Math.round(240*a)];
   });cloud.wrapU=cloud.wrapV=B.Texture.CLAMP_ADDRESSMODE;return cloud;
  }
  const cloudMats=[301,302,303].map(seed=>alphaSurface('Soft moving cloud '+seed,cloudTexture(seed),.93));
  for(let i=0;i<12;i++){const m=remember(B.MeshBuilder.CreatePlane('Drifting horizon cloud '+i,{width:84+(i%4)*15,height:29+(i%3)*7},scene));m.material=cloudMats[i%3];m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;m.alphaIndex=1;clouds.push({m,a:i*TAU/12,r:355+(i%4)*46,y:77+(i%5)*17});}
  const mistMat=alphaSurface('Frosting Falls mist',cloudMats[1].diffuseTexture,.38);
  for(let k=0;k<3;k++)for(let j=0;j<3;j++){const x=-173+k*5+2*Math.sin(18*.4),z=128;const m=remember(B.MeshBuilder.CreatePlane('Waterfall mist',{width:4.5,height:2.5},scene));m.material=mistMat;m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;m.alphaIndex=2;mists.push({m,x,z,y:core.height(x,z),phase:j/3+k*.17});}
  // Individual tiny grass meshes share one material. Only nearby clumps animate.
  const grassMat=matte('Wind-swept living vegetation','#ffffff');grassMat.specularColor=new C(.015,.015,.015);
  function tuft(q){
   const next=rng(q.seed),pos=[],idx=[],uv=[],colors=[];
   const reed=q.kind==='reed',baseColor=reed?[.30,.52,.29]:[.31,.60,.39],tipColor=reed?[.67,.79,.42]:[.53,.78,.52];
   function tri(a,b,c,ca,cb,cc){let i=pos.length/3;pos.push(...a,...b,...c);idx.push(i,i+1,i+2);uv.push(0,0,1,0,.5,1);for(const co of [ca,cb,cc])colors.push(...co,1);}
   for(let j=0;j<(reed?13:10);j++){
    const a=next()*TAU,x=(next()-.5)*.86,z=(next()-.5)*.86,h=(reed?.7:.32)+next()*(reed?.61:.33),w=.055+next()*.055,dx=Math.cos(a)*w,dz=Math.sin(a)*w,bx=Math.cos(a+1.1)*h*.20,bz=Math.sin(a+1.1)*h*.20;
    const left=[x-dx,0,z-dz],right=[x+dx,0,z+dz],ml=[x+bx*.55-dx*.62,h*.56,z+bz*.55-dz*.62],mr=[x+bx*.55+dx*.62,h*.56,z+bz*.55+dz*.62],tip=[x+bx,h,z+bz];
    tri(left,right,mr,baseColor,baseColor,tipColor);tri(left,mr,ml,baseColor,tipColor,tipColor);tri(ml,mr,tip,tipColor,tipColor,tipColor);
    if(!reed&&j%3===0){const flower=[[.99,.56,.75],[.99,.89,.49],[.89,.75,1]][Math.floor(j/3)%3];for(let k=0;k<5;k++){const a=k*TAU/5,b=(k+1)*TAU/5;tri(tip,[tip[0]+Math.cos(a)*.095,h+.025,tip[2]+Math.sin(a)*.095],[tip[0]+Math.cos(b)*.095,h+.025,tip[2]+Math.sin(b)*.095],[1,.93,.59],flower,flower);}}
   }
   const m=dataMesh(reed?'Windy riverbank reeds':'Meadow flowers and grass',pos,idx,uv,colors,grassMat);m.position.set(q.x,q.y+.015,q.z);return {...q,m,on:false};
  }
  for(const q of plan(core,clear))plants.push(tuft(q));
  const vegetationNodes=new Set(plants.map(q=>q.m)),mistNodes=new Set(mists.map(q=>q.m));
  function setQuality(value){tier=value;high=!!value.waterNormals;water.bumpTexture=high?normal:null;sea.bumpTexture=high?seaNormal:null;lastVisibility=1;animationClock=1;}
  function setEnabled(on){enabled=!!on;for(const m of nodes)m.setEnabled(enabled&&!vegetationNodes.has(m)&&!mistNodes.has(m));for(const q of [...plants,...mists])q.on=false;lastVisibility=1;animationClock=1;}
  function animate(dt,p){
   if(!enabled)return;t+=Math.max(0,Math.min(.06,dt));lastVisibility+=dt;animationClock+=dt;if(animationClock<1/tier.animateHz)return;animationClock%=1/tier.animateHz;
   foamTex.uOffset=(t*.10)%1;seaFoamTex.uOffset=(t*.032)%1;seaFoam.alpha=.48+.12*Math.sin(t*.65);cascadeTex.vOffset=(-t*.28)%1;
   if(high){normal.vOffset=(t*.072)%1;normal.uOffset=(t*.019)%1;seaNormal.uOffset=(t*.014)%1;seaNormal.vOffset=(t*.023)%1;}
   for(const q of clouds){const a=q.a+t*.0019;q.m.position.set(Math.cos(a)*q.r,q.y+1.2*Math.sin(t*.05+q.a),Math.sin(a)*q.r);}
   const mistNear=Math.hypot(p.x+167,p.z-145)<tier.mist;
   for(const q of mists){if(q.on!==mistNear){q.on=mistNear;q.m.setEnabled(mistNear);}if(mistNear){const f=(t*.23+q.phase)%1;q.m.position.set(q.x+(f-.5)*2,q.y+.35+f*2,q.z-f*1.5);q.m.scaling.set(.6+f*1.2,.6+f*.65,1);q.m.visibility=Math.sin(f*Math.PI)*.85;}}
   if(lastVisibility>.22){lastVisibility=0;for(const q of plants){const on=Math.hypot(p.x-q.x,p.z-q.z)<(tier.plant+(q.on?6:0))&&Math.abs((p.y||0)-q.y)<30;if(on!==q.on){q.on=on;q.m.setEnabled(on);}}}
   for(const q of plants)if(q.on){q.m.rotation.z=.10*Math.sin(t*1.65+q.phase+q.x*.04);q.m.rotation.x=.055*Math.cos(t*1.2+q.phase);}
  }
  setEnabled(false);return{setEnabled,setQuality,animate,stats:()=>({plants:plants.length,clouds:clouds.length,mists:mists.length})};
 }
 // Original wind-and-water ambience, generated from a noise buffer. No downloads or autoplay.
 function createAudio(win,doc){
  const key='xcandy.environment.ambience.v1';let state={enabled:true,volume:.42},ctx=null,layers=null,elapsed=1,wasActive=false;
  try{const saved=JSON.parse(win.localStorage.getItem(key)||'null');if(saved)state={enabled:saved.enabled!==false,volume:clamp(Number.isFinite(saved.volume)?saved.volume:.42)};}catch{}
  function save(){try{win.localStorage.setItem(key,JSON.stringify(state));}catch{}}
  function silence(){if(layers&&ctx)for(const q of Object.values(layers))q.gain.gain.setTargetAtTime(0,ctx.currentTime,.07);wasActive=false;elapsed=1;}
  function unlock(){
   if(!state.enabled)return;
   try{
    if(!ctx){const Audio=win.AudioContext||win.webkitAudioContext;if(!Audio)return;ctx=new Audio();const next=rng(300202),size=Math.round(ctx.sampleRate*3),buffer=ctx.createBuffer(1,size,ctx.sampleRate),data=buffer.getChannelData(0);let sm=0;
      for(let i=0;i<size;i++){sm=.92*sm+.08*(next()*2-1);const f=Math.min(1,i/320,(size-1-i)/320);data[i]=sm*.82*Math.max(0,f);}
      layers={};for(const [name,freq,type,q] of [['wind',310,'lowpass',.55],['water',1050,'bandpass',.55],['surf',480,'bandpass',.7]]){const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;filter.type=type;filter.frequency.value=freq;filter.Q.value=q;gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.start(0,(name==='water'?.7:name==='surf'?1.5:0));layers[name]={source,filter,gain};}
    }if(ctx.state==='suspended')Promise.resolve(ctx.resume()).catch(()=>{});
   }catch(e){console.warn('Island ambience unavailable',e);layers=null;}
  }
  function set(patch){Object.assign(state,patch);state.volume=clamp(state.volume);save();if(!state.enabled)silence();else unlock();elapsed=1;}
  function update(dt,core,p,active,factor=1){
   if(!layers||!ctx)return;active=!!(active&&core&&state.enabled&&!doc.hidden);
   if(!active){if(wasActive)silence();return;}
   wasActive=true;elapsed+=dt;if(elapsed<.18)return;elapsed=0;
   const mix=ambienceMix(core,p,factor),gain=.42*state.volume;
   for(const [name,q] of Object.entries(layers))q.gain.gain.setTargetAtTime(mix[name]*gain,ctx.currentTime,.20);
  }
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)silence();});
  return{unlock,set,update,silence,snapshot:()=>({...state})};
 }
 const api={plan,ambienceMix,create,createAudio};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyLivingIsland=api;
})(globalThis);
