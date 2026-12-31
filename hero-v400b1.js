/* XC-HERO-INTEGRATION-001 · Phase B1: original PM walking artwork.
   No physics, scoring, controller mapping, inventory, or combat logic. */
(function(root){'use strict';
 const STORE='xcandy.hero.selection.v400a';
 const WALK={"0":[{"angle":0,"url":"pm-walk-000-01.webp","width":210,"height":343,"anchorX":0.5},{"angle":0,"url":"pm-walk-000-02.webp","width":201,"height":343,"anchorX":0.5},{"angle":0,"url":"pm-walk-000-03.webp","width":201,"height":349,"anchorX":0.5},{"angle":0,"url":"pm-walk-000-04.webp","width":199,"height":343,"anchorX":0.5}],"180":[{"angle":180,"url":"pm-walk-180-01.webp","width":207,"height":340,"anchorX":0.5},{"angle":180,"url":"pm-walk-180-02.webp","width":212,"height":338,"anchorX":0.5},{"angle":180,"url":"pm-walk-180-03.webp","width":204,"height":339,"anchorX":0.5},{"angle":180,"url":"pm-walk-180-04.webp","width":203,"height":340,"anchorX":0.5}],"270":[{"angle":270,"url":"pm-walk-270-01.webp","width":204,"height":342,"anchorX":0.5},{"angle":270,"url":"pm-walk-270-02.webp","width":253,"height":341,"anchorX":0.5},{"angle":270,"url":"pm-walk-270-03.webp","width":204,"height":340,"anchorX":0.5},{"angle":270,"url":"pm-walk-270-04.webp","width":235,"height":342,"anchorX":0.5}],"315":[{"angle":315,"url":"pm-walk-315-01.webp","width":262,"height":421,"anchorX":0.5},{"angle":315,"url":"pm-walk-315-02.webp","width":234,"height":416,"anchorX":0.5},{"angle":315,"url":"pm-walk-315-03.webp","width":231,"height":410,"anchorX":0.5},{"angle":315,"url":"pm-walk-315-04.webp","width":252,"height":412,"anchorX":0.5},{"angle":315,"url":"pm-walk-315-05.webp","width":254,"height":411,"anchorX":0.5},{"angle":315,"url":"pm-walk-315-06.webp","width":234,"height":410,"anchorX":0.5},{"angle":315,"url":"pm-walk-315-07.webp","width":217,"height":407,"anchorX":0.5},{"angle":315,"url":"pm-walk-315-08.webp","width":223,"height":410,"anchorX":0.5}]};
 const normalize=a=>((a%360)+360)%360;
 const gap=(a,b)=>Math.abs(((a-b+540)%360)-180);
 function closest(frames,angle){return frames.reduce((best,f)=>!best||gap(f.angle,angle)<gap(best.angle,angle)?f:best,null);}
 // Source angles: front 0, left-facing profile 90, rear 180, right-facing profile 270.
 function sourceAngle(dx,dz,heading){return normalize((heading-Math.atan2(dx,dz))*180/Math.PI);}
 function valid(id,data){return id==='classic'||data.some(h=>h.id===id);}
 function read(storage,data){try{const id=storage?.getItem(STORE);if(valid(id,data))return id;}catch{}return 'pm';}
 function write(storage,id){try{storage?.setItem(STORE,id);}catch{}}
 // Match the closest original view. Never mirror asymmetric artwork.
 function walkFrame(angle,phase){const bins=[0,45,90,180,270,315].map(angle=>({angle}));const a=closest(bins,angle).angle;const seq=WALK[a];return seq?seq[Math.min(seq.length-1,Math.floor(((phase%1+1)%1)*seq.length))]:null;}
 const api={normalize,gap,closest,sourceAngle,valid,read,write,walkFrame};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
 root.XCandyHeroPhaseA=function(B,scene,camera,avatar,legacy,racer){
  const data=root.XCandyHeroData;const $=id=>document.getElementById(id),storage=(()=>{try{return localStorage;}catch{return null;}})();
  if(!Array.isArray(data)||data.length!==6)throw Error('Missing approved six-hero registry');
  let selected=read(storage,data),current=null,frame=null,lastWanted=null,cache=new Map(),generation=0,clock=0,shown=false,hiddenImported=new Map(),lastStatus='',walkPhase=0;
  const plane=B.MeshBuilder.CreatePlane('Approved hero artwork',{size:1},scene);plane.isPickable=false;plane.receiveShadows=false;plane.setEnabled(false);
  const mat=new B.StandardMaterial('Approved hero alpha artwork',scene);
  const black=new B.Color3(0,0,0),white=new B.Color3(1,1,1);
  mat.diffuseColor=black;mat.specularColor=black;mat.emissiveColor=white;mat.disableLighting=true;
  mat.useAlphaFromDiffuseTexture=true;mat.transparencyMode=B.Material.MATERIAL_ALPHATEST;mat.alphaCutOff=.055;mat.backFaceCulling=true;
  plane.material=mat;
  function status(message){if(lastStatus===message)return;lastStatus=message;$('heroStatus').textContent=message;}
  function setClassic(){
   if(!shown)return;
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
   if(!shown){shown=true;document.body.classList.add('hero-phase-shown');plane.setEnabled(true);}
  }
  function clear(){setClassic();generation++;mat.diffuseTexture=null;mat.emissiveTexture=null;for(const entry of cache.values())entry.texture?.dispose();cache.clear();frame=null;lastWanted=null;walkPhase=0;}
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
   if(current){ensure(closest(current.frames,0));ensure(closest(current.frames,180));if(current.id==='pm')for(const seq of Object.values(WALK))for(const f of seq)ensure(f);status(current.name+' selected. Loading artwork…');}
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
   if(!options.enabled){setClassic();status(options.reason||current.name+' selected · Classic outfit in this state.');return;}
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
   const walking=current.id==='pm'&&!options.lobby&&options.moving;
   if(walking)walkPhase=(walkPhase+Math.min(.1,Math.max(0,options.dt||0))*(options.sprinting?1.65:1))%1;
   else walkPhase=0;
   const motion=walking?walkFrame(angle,walkPhase):null;
   if(motion)ensure(motion);
   const next=motion&&ready(motion)?motion:ready(wanted)?wanted:closest(available,angle);
   if(!next){prune(wanted);setClassic();status('Loading '+current.name+' · Classic outfit shown until the art is ready.');if(cache.get(wanted.url)?.failed)status('Artwork could not load. Check that the heroes folder was uploaded.');return;}
   const entry=cache.get(next.url);entry.last=clock;
   if(next!==frame){mat.diffuseTexture=entry.texture;mat.emissiveTexture=entry.texture;frame=next;}
   const scale=Math.max(.01,avatar.scaling.y),h=1.86*scale,w=h*frame.width/frame.height;
   const viewYaw=Math.atan2(dx,dz),offset=(.5-frame.anchorX)*w;
   plane.position.set(p.x-Math.cos(viewYaw)*offset,p.y+.025+h*.5,p.z+Math.sin(viewYaw)*offset);
   // Front face is -Z; turn it toward the viewpoint without tipping feet off the terrain.
   plane.rotation.y=viewYaw+Math.PI;plane.scaling.set(w,h,1);
   hideClassic();$('heroStageIdentity').hidden=!options.lobby;$('heroLiveName').hidden=options.lobby;$('heroLiveName').textContent=current.name+(motion&&next===motion?' · Original walk':' · Art preview');
   status(current.name+' · '+(motion&&next===motion?'Original walking frame':walking?'Static view / loading walk':next===wanted?'Approved '+next.angle+'° artwork':'Loading nearest view')+' · Phase B1');
   prune(wanted);
  }
  return {sync,selected:()=>selected,select,dispose(){clear();plane.dispose();mat.dispose();}};
 };
})(globalThis);
