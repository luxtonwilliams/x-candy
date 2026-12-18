/* Imported X-Racer cosmetic character. Does not control player movement or game rules. */
(function(root){'use strict';
root.XCandyRacer=function(B,scene,avatar,legacy,onReady){
 const holder=new B.TransformNode('X-Racer visual holder',scene);holder.parent=avatar;
 const glideMotion=root.XCandyGlideMotion.create(), playerMotion=root.XCandyPlayerMotionV3.create();let glideVisual={clip:null,scale:0,bob:0},gestureAge=null,previewAge=0,lastPreview="";
 let ready=false,groups=new Map(),current=null,appearance={},imported=[],mats=new Map(),failed=false,handNode=null,handBone=null,handMesh=null,propAnchor=null,armTracks=[],layerActive=false,layerMix=0,layerActiveName="",gestureCount=0;
 const paletteMap={Dragonfruit:'hood',Raspberry:'berry',Lagoon:'cyan','Tidal seam':'hair',Midnight:'pants',Vanilla:'cream',Porcelain:'skin'};
 function apply(s){appearance=s||{};if(!ready)return;for(const [m,base] of mats){const hex=appearance.palette?.[paletteMap[m.name]];m.albedoColor=hex?B.Color3.FromHexString(hex).toLinearSpace():base.clone();}}
 // Visual-only animation layering: keep the existing locomotion clock and hand joint.
 const locomotion=new Set(['V3_Walk_Loop','V3_Run_Loop','V3_Sprint_Loop']);
 const layerable=new Set(['V3_Idle_Loop',...locomotion]);
 const armNames=new Set(['Arm.R','Forearm.R','Hand.R','Arm.L','Forearm.L','Hand.L']);
 const suffix='__body_only', baseName=n=>n.endsWith(suffix)?n.slice(0,-suffix.length):n;
 const isArm=ta=>armNames.has(ta.target?.name);
 function subset(source,name,keep){const selected=source.targetedAnimations.filter(keep);if(!selected.length)return null;const g=new B.AnimationGroup(name,scene);for(const ta of selected){const anim=ta.animation.clone();anim.enableBlending=true;anim.blendingSpeed=.12;g.addTargetedAnimation(anim,ta.target);}return g;}
 // Body groups own only the non-arm tracks. The six cosmetic arm transforms
 // have a single writer: this renderer, on the same frame before scene.render().
 function prepareLayers(){
   const gesture=groups.get('V4_Candy_Blast_Single');
   if(!gesture)throw Error('Missing candy gesture clip');
   armTracks=gesture.targetedAnimations.filter(isArm).map(ta=>({target:ta.target,keys:ta.animation.getKeys(),start:ta.target.rotationQuaternion?.clone(),rest:null}));
   if(new Set(armTracks.map(t=>t.target.name)).size!==armNames.size)throw Error('Missing six cosmetic arm tracks');
   for(const track of armTracks){if(!track.keys.length||!track.target.rotationQuaternion)throw Error('Invalid cosmetic joint '+track.target.name);track.rest=track.keys[0].value.clone();}
   for(const name of layerable){const source=groups.get(name);if(!source||!source.targetedAnimations.some(isArm))throw Error('Missing body layer '+name);const g=subset(source,name+suffix,ta=>!isArm(ta));if(!g)throw Error('Empty body layer');groups.set(g.name,g);}
 }
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 const pulseDuration=.56;
 function sampleTrack(track,t){const k=track.keys,f=k[0].frame+(k[k.length-1].frame-k[0].frame)*clamp(t);let i=0;while(i+1<k.length&&k[i+1].frame<f)i++;const a=k[i],b=k[Math.min(i+1,k.length-1)];return B.Quaternion.Slerp(a.value,b.value,b.frame===a.frame?0:clamp((f-a.frame)/(b.frame-a.frame)));}
 function paintArms(dt,age){
   layerMix=Math.min(1,layerMix+dt*12);
   const t=age===null?0:clamp(age/pulseDuration);
   // Cartoony, readable bounce on the original candy gesture. No gameplay effects.
   const bounce=age===null?0:Math.sin(Math.PI*ease(t))*Math.sin(Math.PI*clamp(t*2.1));
   const flick=age===null?0:Math.sin(Math.PI*t)*Math.cos(Math.PI*2*t);
   for(const track of armTracks){
     let desired=age===null?track.rest.clone():B.Quaternion.Slerp(track.rest,sampleTrack(track,t),2.5);
     const arm=track.target.name.startsWith('Arm.'),forearm=track.target.name.startsWith('Forearm.');
     if(arm||forearm){const offset=arm?.40*bounce:.25*flick;desired=desired.multiply(B.Quaternion.RotationAxis(B.Axis.X,offset));}
     desired.normalize();track.target.rotationQuaternion.copyFrom(B.Quaternion.Slerp(track.start||track.rest,desired,ease(layerMix)));
   }
 }
 function select(name){const next=groups.get(name)||groups.get('Idle');if(!next||next===current)return;let phase=null;if(current&&(baseName(current.name)===baseName(next.name)||(locomotion.has(baseName(current.name))&&locomotion.has(baseName(next.name))))){const f=current.animatables?.[0]?.masterFrame,range=current.to-current.from;if(Number.isFinite(f)&&range>0)phase=((f-current.from)/range%1+1)%1;}if(current)current.stop();current=next;next.start(!root.XCandyPlayerMotionV3.oneShots.has(baseName(name)),1,next.from,next.to);if(phase!==null&&next.goToFrame)next.goToFrame(next.from+phase*(next.to-next.from));}
 async function load(){try{
   if(!B.SceneLoader?.ImportMeshAsync)throw Error('glTF loader unavailable');
   const result=await B.SceneLoader.ImportMeshAsync('', './','x-racer-animations-v26.glb',scene);
   const nodes=[...result.meshes,...(result.transformNodes||[])];
   for(const n of nodes)if(!n.parent)n.parent=holder;
   imported=result.meshes.filter(m=>m.getTotalVertices()>0);
   handNode=nodes.find(n=>n.name==='Hand.R')||null;propAnchor=nodes.find(n=>n.name==='CandyPod')||null;if(!propAnchor&&handNode){propAnchor=new B.TransformNode('Candy accessory anchor',scene);propAnchor.parent=handNode;propAnchor.position.y=.072;}handBone=(result.skeletons||[]).flatMap(s=>s.bones||[]).find(b=>b.name==='Hand.R')||null;handMesh=imported.find(m=>m.skeleton)||null;
   groups=new Map(result.animationGroups.map(g=>[g.name,g]));
   if(!imported.length||!['Idle','Walk','Run','Jump','Freefall_Enter','Freefall_Loop','Freefall_To_Glider','Glide_Loop','Glider_Land'].every(n=>groups.has(n)))throw Error('Incomplete X-Racer model');
   for(const g of groups.values()){g.stop();for(const ta of g.targetedAnimations){ta.animation.enableBlending=true;ta.animation.blendingSpeed=.12;}}
   for(const m of imported){m.isPickable=false;m.receiveShadows=true;const materials=m.material?.subMaterials||[m.material];for(const mat of materials)if(mat?.albedoColor&&!mats.has(mat))mats.set(mat,mat.albedoColor.clone());}
   prepareLayers();ready=true;apply(appearance);select('V3_Idle_Loop');for(const m of legacy)m.isVisible=false;onReady?.();
  }catch(e){failed=true;ready=false;holder.setEnabled(false);for(const g of groups.values())g.stop();for(const m of legacy)m.isVisible=true;console.warn('X-Racer unavailable; using original Candy Bot.',e);}}
 function update(p,playing,dt,celebrating=false,preview='',riding=false,exitProgress=null,holdingCandy=false){
   if(preview!==lastPreview){if(preview==='Arrival_Sequence'||lastPreview==='Arrival_Sequence')glideMotion.reset();lastPreview=preview;previewAge=0;}else previewAge+=dt;
   const arrivalPreview=!playing&&preview==='Arrival_Sequence';
   const swim=playing&&p.swimming,glide=playing&&p.gliding&&!riding,move=playing&&p.moving;
   const freefall=playing&&p.freefall&&!riding;
   glideVisual=glideMotion.step(arrivalPreview?(previewAge>=2.25&&previewAge<5.5):!!glide,arrivalPreview?previewAge>=5.5:!!(playing&&p.grounded),dt,arrivalPreview?previewAge<2.25:!!freefall);
   if(!ready)return;
   let name=arrivalPreview?(glideVisual.clip||'V3_Idle_Loop'):playerMotion.step(p,playing,dt,glideVisual.clip,celebrating,preview,riding);
   const movingPreview=!playing&&['Candy_Blast_Single','Run_Candy_Gesture','Sprint_Candy_Gesture'].includes(preview);
   if(movingPreview)name=preview==='Candy_Blast_Single'?'V3_Idle_Loop':preview==='Run_Candy_Gesture'?'V3_Run_Loop':'V3_Sprint_Loop';
   const exit=exitProgress!==null?exitProgress:(!playing&&preview==='Elimination_Sugar_Teleport'?Math.min(1,previewAge/1.45):null);
   if(exit!==null)name='V4_Elimination_Sugar_Teleport';
   const eligible=playing&&!riding&&p.grounded&&!p.swimming&&!p.grinding&&!glideVisual.clip&&exit===null;
   if(gestureAge!==null){gestureAge+=dt;if(gestureAge>=pulseDuration||!eligible)gestureAge=null;}
   const age=movingPreview?((previewAge%1.1)<pulseDuration?previewAge%1.1:null):gestureAge;
   const layered=(movingPreview||(eligible&&(holdingCandy||age!==null)))&&layerable.has(name);
   if(layered&&!layerActive){layerMix=0;for(const t of armTracks)t.start=t.target.rotationQuaternion.clone();}
   layerActive=layered;layerActiveName=layered?(age===null?'Candy pose':'Candy pulse'):'';
   holder.scaling.setAll(exit===null?1:Math.max(.001,1-Math.max(0,(exit-.42)/.58)));
   select(name+(layered?suffix:''));
   if(glideVisual.clip===name&&current?.name===name){
     if(current.isPlaying)current.pause();
     const frame=current.from+(current.to-current.from)*Math.max(0,Math.min(1,glideVisual.time/glideVisual.duration));current.goToFrame(frame);
   }
   if(layered)paintArms(dt,age);
   // Swim clip contains its own torso movement; do not apply the old duplicate lean.
   const lean=swim&&!move?.12:0,y=swim&&move?.30:glideVisual.bob*.35,mix=1-Math.exp(-dt*10);
   holder.rotation.x+=(lean-holder.rotation.x)*mix;holder.position.y+=(y-holder.position.y)*mix;
 }
 function playCandyGesture(){gestureAge=0;gestureCount++;}
 function resetMotion(){gestureAge=null;layerActive=false;layerMix=0;layerActiveName='';previewAge=0;lastPreview="";holder.scaling.setAll(1);glideMotion.reset();playerMotion.reset();glideVisual={clip:null,scale:0,bob:0};if(ready)select('V3_Idle_Loop');}
 function motionStatus(){return failed?'Model failed to load':!ready?'Loading model…':baseName(current?.name||'Idle').replace(/^V[34]_/,'').replace(/_/g,' ')+(layerActiveName?' + '+layerActiveName:'');}
 function handPosition(){if(!ready)return null;try{if(handNode){handNode.computeWorldMatrix?.(true);return handNode.getAbsolutePosition().clone();}if(handBone&&handMesh)return handBone.getAbsolutePosition(handMesh);}catch(e){}return null;}
 return {load,apply,update,resetMotion,playCandyGesture,motionStatus,gestureCount:()=>gestureCount,glideVisual:()=>glideVisual,handPosition,cosmeticAnchor:()=>ready?propAnchor:null,meshes:()=>ready?imported:[],ready:()=>ready,failed:()=>failed};
};
})(globalThis);
