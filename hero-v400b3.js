/* XC-HERO-INTEGRATION-001 · Phase B3: native R4 rig evaluation (not production-approved).
   No physics, scoring, controller mapping, inventory, or combat logic. */
(function(root){'use strict';
 const STORE='xcandy.hero.selection.v400a';
 const normalize=a=>((a%360)+360)%360;
 const gap=(a,b)=>Math.abs(((a-b+540)%360)-180);
 function closest(frames,angle){return frames.reduce((best,f)=>!best||gap(f.angle,angle)<gap(best.angle,angle)?f:best,null);}
 // Source angles: front 0, left-facing profile 90, rear 180, right-facing profile 270.
 function sourceAngle(dx,dz,heading){return normalize((heading-Math.atan2(dx,dz))*180/Math.PI);}
 function valid(id,data){return id==='classic'||data.some(h=>h.id===id);}
 function read(storage,data){try{const id=storage?.getItem(STORE);if(valid(id,data))return id;}catch{}return 'pm';}
 function write(storage,id){try{storage?.setItem(STORE,id);}catch{}}
 function chooseClip(o){if(o.lobby)return o.wave?'Wave':'Idle';if(o.swimming||o.grinding)return 'Idle';if(!o.grounded||o.freefall||o.gliding)return 'Jump';return o.moving?(o.speed>6?'Sprint':o.speed>4.8?'Run':'Walk'):'Idle';}
 const api={normalize,gap,closest,sourceAngle,valid,read,write,chooseClip};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
 root.XCandyHeroPhaseA=function(B,scene,camera,avatar,legacy,racer){
  const data=root.XCandyHeroData;const $=id=>document.getElementById(id),storage=(()=>{try{return localStorage;}catch{return null;}})();
  if(!Array.isArray(data)||data.length!==6)throw Error('Missing approved six-hero registry');
  let selected=read(storage,data),current=null,frame=null,lastWanted=null,cache=new Map(),generation=0,clock=0,shown=false,hiddenImported=new Map(),lastStatus='';
  let native=null,loading=null,loadFailed=false,disposed=false,playing=null,airAge=0;
  const holder=new B.TransformNode('Peppermint Max R4 visual only',scene);holder.parent=avatar;holder.scaling.setAll(1.86/(2.31592655-.015));holder.position.y=-.015*holder.scaling.y;holder.setEnabled(false);
  async function loadNative(){if(native||loading||loadFailed||disposed)return loading;loading=(async()=>{let result;try{result=await B.SceneLoader.ImportMeshAsync('', './','peppermint-max-r4-review.glb',scene);if(disposed){for(const g of result.animationGroups)g.dispose();for(const n of result.meshes)n.dispose();for(const n of result.transformNodes||[])n.dispose();for(const sk of result.skeletons||[])sk.dispose();return;}const nodes=[...new Set([...result.meshes,...(result.transformNodes||[])])];for(const n of nodes)if(!n.parent)n.parent=holder;const meshes=result.meshes.filter(m=>m.getTotalVertices()>0),groups=new Map(result.animationGroups.map(g=>[g.name,g]));if(!meshes.length||!result.skeletons?.length||!['Idle','Walk','Run','Sprint','Jump','Wave'].every(n=>groups.has(n)))throw Error('R4 rig or clips missing');for(const g of groups.values()){g.stop();for(const ta of g.targetedAnimations){ta.animation.enableBlending=true;ta.animation.blendingSpeed=.15;}}for(const m of meshes){m.isPickable=false;m.receiveShadows=true;if(/^Equipment_/.test(m.name))m.setEnabled(false);}native={groups,meshes,skeletons:result.skeletons};}catch(e){loadFailed=true;holder.setEnabled(false);if(result){for(const g of result.animationGroups||[])g.stop();}console.warn('R4 test rig unavailable',e);}finally{loading=null;}})();return loading;}
  function stopNative(){holder.setEnabled(false);if(playing){playing.stop();playing=null;}airAge=0;}
  function animateNative(o){const clip=chooseClip(o),g=native.groups.get(clip)||native.groups.get('Idle');if(playing!==g){const prior=playing;let phase=0;if(prior&&['Walk','Run','Sprint'].includes(prior.name)&&['Walk','Run','Sprint'].includes(clip)){const f=prior.animatables?.[0]?.masterFrame;if(Number.isFinite(f))phase=Math.max(0,Math.min(1,(f-prior.from)/Math.max(1,prior.to-prior.from)));}prior?.stop();playing=g;airAge=0;g.start(clip!=='Jump'&&clip!=='Wave',1,g.from,g.to);if(phase)g.goToFrame(g.from+(g.to-g.from)*phase);}
   if(clip==='Jump'){airAge+=Math.max(0,Math.min(.1,o.dt||0));const phase=(o.gliding||o.freefall) ? .48 : Math.min(.84,airAge/.85);g.pause();g.goToFrame(g.from+(g.to-g.from)*phase);}return clip;}
 
  const plane=B.MeshBuilder.CreatePlane('Approved hero artwork',{size:1},scene);plane.isPickable=false;plane.receiveShadows=false;plane.setEnabled(false);
  const mat=new B.StandardMaterial('Approved hero alpha artwork',scene);
  const black=new B.Color3(0,0,0),white=new B.Color3(1,1,1);
  mat.diffuseColor=black;mat.specularColor=black;mat.emissiveColor=white;mat.disableLighting=true;
  mat.useAlphaFromDiffuseTexture=true;mat.transparencyMode=B.Material.MATERIAL_ALPHATEST;mat.alphaCutOff=.055;mat.backFaceCulling=true;
  plane.material=mat;
  function status(message){if(lastStatus===message)return;lastStatus=message;$('heroStatus').textContent=message;}
  function setClassic(){
   stopNative();if(!shown)return;
   plane.setEnabled(false);
   for(const [mesh,old] of hiddenImported)if(!mesh.isDisposed?.())mesh.isVisible=old;
   hiddenImported.clear();
   // Racer loader normally manages the legacy fallback. Restore its current, not stale, state.
   for(const mesh of legacy)if(!mesh.isDisposed?.())mesh.isVisible=!racer.ready();
   shown=false;document.body.classList.remove('hero-phase-shown');$('heroStageIdentity').hidden=true;$('heroLiveName').hidden=true;
  }
  function hideClassic(){
   for(const mesh of racer.meshes()){if(!hiddenImported.has(mesh))hiddenImported.set(mesh,mesh.isVisible);mesh.isVisible=false;}
   for(const mesh of legacy)mesh.isVisible=false;
   if(!shown){shown=true;document.body.classList.add('hero-phase-shown');}
  }
  function clear(){setClassic();generation++;mat.diffuseTexture=null;mat.emissiveTexture=null;for(const entry of cache.values())entry.texture?.dispose();cache.clear();frame=null;lastWanted=null;}
  function ensure(f){
   if(!f)return null;
   let entry=cache.get(f.url);
   if(entry){entry.last=clock;return entry;}
   const ticket=generation;entry={texture:null,failed:false,last:clock};
   cache.set(f.url,entry);
   try{
    entry.texture=new B.Texture(f.url,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,()=>{},()=>{if(ticket===generation)entry.failed=true;});
    entry.texture.hasAlpha=true;entry.texture.wrapU=B.Texture.CLAMP_ADDRESSMODE;entry.texture.wrapV=B.Texture.CLAMP_ADDRESSMODE;entry.texture.anisotropicFilteringLevel=2;
   }catch{entry.failed=true;}
   return entry;
  }
  function ready(f){const e=cache.get(f.url);return !!(e&&!e.failed&&e.texture?.isReady());}
  function prune(wanted){
   if(cache.size<=32)return;
   const e=[...cache.entries()].filter(([a])=>a!==frame?.url&&a!==wanted?.url).sort((a,b)=>a[1].last-b[1].last);
   while(cache.size>32&&e.length){const [a,entry]=e.shift();entry.texture?.dispose();cache.delete(a);}
  }
  function refresh(){
   for(const button of $('heroChoices').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.hero===selected));
   $('heroClassic').setAttribute('aria-pressed',String(selected==='classic'));
   $('heroSelectedName').textContent=current?.name||'Classic outfit';
   $('heroStageName').textContent=current?.name||'Classic outfit';
  }
  function select(id){
   if(!valid(id,data))return;
   if(id!==selected||!current){clear();selected=id;write(storage,id);}
   current=data.find(h=>h.id===selected)||null;refresh();
   if(current){if(current.id==='pm'){loadNative();status('Peppermint Max selected · loading native R4 prototype…');}else{ensure(closest(current.frames,0));ensure(closest(current.frames,180));status(current.name+' · lobby artwork only. Native rig pending.');}}
   else status('Classic outfit selected. Your Locker outfit and original animation are active.');
  }
  for(const h of data){
   const button=document.createElement('button');button.type='button';button.className='hero-choice';button.dataset.hero=h.id;button.setAttribute('aria-pressed','false');
   const image=document.createElement('img');image.src=closest(h.frames,0).url;image.alt='';image.loading='lazy';image.decoding='async';
   const label=document.createElement('span');label.textContent=h.name;button.append(image,label);
   button.addEventListener('click',()=>select(h.id));$('heroChoices').append(button);
  }
  $('heroClassic').addEventListener('click',()=>select('classic'));
  select(selected);
  function sync(options){
   clock++;
   if(!current){setClassic();return;}
   if(current.id==='pm'){
    if(!options.nativeEnabled){setClassic();status('R4 test available in lobby, Training and Free Explore · original outfit elsewhere.');return;}
    if(!native){setClassic();loadNative();status(loadFailed?'3D asset failed to load · classic outfit shown. Check the GLB upload.':'Loading native Peppermint Max · classic outfit shown temporarily.');return;}
    plane.setEnabled(false);holder.setEnabled(true);hideClassic();const clip=animateNative(options);$('heroStageIdentity').hidden=!options.lobby;$('heroLiveName').hidden=options.lobby;$('heroLiveName').textContent='Peppermint Max · 3D R4 test';status('Native R4 prototype · '+clip+(options.swimming||options.grinding||options.gliding||options.freefall?' (temporary pose; dedicated clip pending)':''));return;
   }
   if(!options.lobby||!options.enabled){setClassic();status(current.name+' · 3D rig pending; classic outfit in gameplay.');return;}
   stopNative();
   const p=avatar.position,dx=camera.position.x-p.x,dz=camera.position.z-p.z;
   const angle=sourceAngle(dx,dz,avatar.rotation.y);
   let wanted=closest(current.frames,angle);
   // Angular hysteresis: hold the previous bin until the next is meaningfully closer.
   if(lastWanted&&gap(lastWanted.angle,angle)<=gap(wanted.angle,angle)+3)wanted=lastWanted;
   lastWanted=wanted;
   ensure(wanted);
   // Preload two neighbouring angles; keep only a bounded cache for TV/browser memory.
   const i=current.frames.indexOf(wanted);
   ensure(current.frames[(i+1)%current.frames.length]);ensure(current.frames[(i+current.frames.length-1)%current.frames.length]);
   const available=current.frames.filter(ready);
   const next=ready(wanted)?wanted:closest(available,angle);
   if(!next){prune(wanted);setClassic();status('Loading '+current.name+' · Classic outfit shown until the art is ready.');if(cache.get(wanted.url)?.failed)status('Artwork could not load. Check that the heroes folder was uploaded.');return;}
   const entry=cache.get(next.url);entry.last=clock;
   if(next!==frame){mat.diffuseTexture=entry.texture;mat.emissiveTexture=entry.texture;frame=next;}
   const scale=Math.max(.01,avatar.scaling.y),h=1.86*scale,w=h*frame.width/frame.height;
   const viewYaw=Math.atan2(dx,dz),offset=(.5-frame.anchorX)*w;
   plane.position.set(p.x-Math.cos(viewYaw)*offset,p.y+.025+h*.5,p.z+Math.sin(viewYaw)*offset);
   // Front face is -Z; turn it toward the viewpoint without tipping feet off the terrain.
   plane.rotation.y=viewYaw+Math.PI;plane.scaling.set(w,h,1);
   plane.setEnabled(true);hideClassic();$('heroStageIdentity').hidden=!options.lobby;$('heroLiveName').hidden=options.lobby;$('heroLiveName').textContent=current.name+' · Lobby artwork';
   status(current.name+' · approved lobby artwork; 3D rig pending.');
   prune(wanted);
  }
  return {sync,selected:()=>selected,select,motionStatus:()=>selected==='pm'&&playing&&shown?'R4 3D · '+playing.name:null,dispose(){disposed=true;clear();for(const g of native?.groups.values()||[])g.dispose();for(const sk of native?.skeletons||[])sk.dispose();holder.dispose();plane.dispose();mat.dispose();}};
 };
})(globalThis);
