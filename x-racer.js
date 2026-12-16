/* Imported X-Racer cosmetic character. Does not control player movement or game rules. */
(function(root){'use strict';
root.XCandyRacer=function(B,scene,avatar,legacy,onReady){
 const holder=new B.TransformNode('X-Racer visual holder',scene);holder.parent=avatar;
 const glideMotion=root.XCandyGlideMotion.create(), playerMotion=root.XCandyPlayerMotionV3.create();let glideVisual={clip:null,scale:0,bob:0},gestureTime=0,previewAge=0,lastPreview="";
 let ready=false,groups=new Map(),current=null,appearance={},imported=[],mats=new Map(),failed=false,handNode=null,handBone=null,handMesh=null,propAnchor=null;
 const paletteMap={Dragonfruit:'hood',Raspberry:'berry',Lagoon:'cyan','Tidal seam':'hair',Midnight:'pants',Vanilla:'cream',Porcelain:'skin'};
 function apply(s){appearance=s||{};if(!ready)return;for(const [m,base] of mats){const hex=appearance.palette?.[paletteMap[m.name]];m.albedoColor=hex?B.Color3.FromHexString(hex).toLinearSpace():base.clone();}}
 const locomotion=new Set(['V3_Walk_Loop','V3_Run_Loop','V3_Sprint_Loop']);
 function select(name){const next=groups.get(name)||groups.get('Idle');if(!next||next===current)return;let phase=null;if(current&&locomotion.has(current.name)&&locomotion.has(next.name)){const f=current.animatables?.[0]?.masterFrame,range=current.to-current.from;if(Number.isFinite(f)&&range>0)phase=((f-current.from)/range%1+1)%1;}if(current)current.stop();current=next;next.start(!root.XCandyPlayerMotionV3.oneShots.has(name),1,next.from,next.to);if(phase!==null&&next.goToFrame)next.goToFrame(next.from+phase*(next.to-next.from));}
 async function load(){try{
   if(!B.SceneLoader?.ImportMeshAsync)throw Error('glTF loader unavailable');
   const result=await B.SceneLoader.ImportMeshAsync('', './','x-racer-animations-v24.glb',scene);
   const nodes=[...result.meshes,...(result.transformNodes||[])];
   for(const n of nodes)if(!n.parent)n.parent=holder;
   imported=result.meshes.filter(m=>m.getTotalVertices()>0);
   handNode=nodes.find(n=>n.name==='Hand.R')||null;propAnchor=nodes.find(n=>n.name==='CandyPod')||null;if(!propAnchor&&handNode){propAnchor=new B.TransformNode('Candy accessory anchor',scene);propAnchor.parent=handNode;propAnchor.position.y=.072;}handBone=(result.skeletons||[]).flatMap(s=>s.bones||[]).find(b=>b.name==='Hand.R')||null;handMesh=imported.find(m=>m.skeleton)||null;
   groups=new Map(result.animationGroups.map(g=>[g.name,g]));
   if(!imported.length||!['Idle','Walk','Run','Jump'].every(n=>groups.has(n)))throw Error('Incomplete X-Racer model');
   for(const g of groups.values()){g.stop();for(const ta of g.targetedAnimations){ta.animation.enableBlending=true;ta.animation.blendingSpeed=.12;}}
   for(const m of imported){m.isPickable=false;m.receiveShadows=true;const materials=m.material?.subMaterials||[m.material];for(const mat of materials)if(mat?.albedoColor&&!mats.has(mat))mats.set(mat,mat.albedoColor.clone());}
   ready=true;apply(appearance);select('V3_Idle_Loop');for(const m of legacy)m.isVisible=false;onReady?.();
  }catch(e){failed=true;ready=false;holder.setEnabled(false);for(const g of groups.values())g.stop();for(const m of legacy)m.isVisible=true;console.warn('X-Racer unavailable; using original Candy Bot.',e);}}
 function update(p,playing,dt,celebrating=false,preview='',riding=false,exitProgress=null){
   const swim=playing&&p.swimming,glide=playing&&p.gliding&&!riding,move=playing&&p.moving;
   glideVisual=glideMotion.step(!!glide,!!(playing&&p.grounded),dt);
   if(!ready)return;
   let name=playerMotion.step(p,playing,dt,glideVisual.clip,celebrating,preview,riding);
   if(preview!==lastPreview){lastPreview=preview;previewAge=0;}else previewAge+=dt;
   if(gestureTime>0){gestureTime=Math.max(0,gestureTime-dt);if(playing&&!riding&&p.grounded&&!p.moving&&!p.swimming&&!glideVisual.clip)name='V4_Candy_Blast_Single';else gestureTime=0;}
   const exit=exitProgress!==null?exitProgress:(!playing&&preview==='Elimination_Sugar_Teleport'?Math.min(1,previewAge/1.45):null);
   if(exit!==null)name='V4_Elimination_Sugar_Teleport';
   holder.scaling.setAll(exit===null?1:Math.max(.001,1-Math.max(0,(exit-.42)/.58)));
   select(name);
   // Swim clip contains its own torso movement; do not apply the old duplicate lean.
   const lean=swim&&!move?.12:0,y=swim&&move?.30:glideVisual.bob*.35,mix=1-Math.exp(-dt*10);
   holder.rotation.x+=(lean-holder.rotation.x)*mix;holder.position.y+=(y-holder.position.y)*mix;
 }
 function playCandyGesture(){gestureTime=1;if(current?.name==='V4_Candy_Blast_Single'){current.stop();current=null;}}
 function resetMotion(){gestureTime=0;previewAge=0;lastPreview="";holder.scaling.setAll(1);glideMotion.reset();playerMotion.reset();glideVisual={clip:null,scale:0,bob:0};if(ready)select('V3_Idle_Loop');}
 function handPosition(){if(!ready)return null;try{if(handNode){handNode.computeWorldMatrix?.(true);return handNode.getAbsolutePosition().clone();}if(handBone&&handMesh)return handBone.getAbsolutePosition(handMesh);}catch(e){}return null;}
 return {load,apply,update,resetMotion,playCandyGesture,glideVisual:()=>glideVisual,handPosition,cosmeticAnchor:()=>ready?propAnchor:null,meshes:()=>ready?imported:[],ready:()=>ready,failed:()=>failed};
};
})(globalThis);
