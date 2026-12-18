/* Cosmetic-only GLB collection. No gameplay, input or scoring hooks. */
(function(root){'use strict';
const files={gumblast:'X-Candy-Gumball-Blaster.glb',lemonlantern:'X-Candy-Jelly-Burst.glb',starwand:'X-Candy-Candy-Laser.glb',chocosplash:'X-Candy-Chocolate-Cannon.glb',frostfreeze:'X-Candy-Soda-Splasher.glb',licoriceloop:'X-Candy-Licorice-Blaster.glb',rainbowpulse:'X-Candy-Crystal-Beam.glb'};
root.XCandyPropPack=function(B,scene,racer,onStatus){
 const models=new Map(),pending=new Map();let active=null,wanted=null;
 function hide(){if(active)active.setEnabled(false);active=null;}
 function status(s){onStatus?.(s);}
 async function load(id){
  if(models.has(id))return models.get(id);if(pending.has(id))return pending.get(id);if(!files[id])return null;
  const promise=(async()=>{let mount=null;try{
   const anchor=racer.cosmeticAnchor();if(!anchor)return null;
   mount=new B.TransformNode('Candy prop mount '+id,scene);mount.parent=anchor;mount.setEnabled(false);
   // All seven assets have the same baked grasp center. Grow the art 25% around that center, not the hand.
   const pivot=new B.TransformNode('Candy prop visual pivot '+id,scene);pivot.parent=mount;pivot.rotation.z=Math.PI/2;pivot.scaling.setAll(.68*1.25);
   const art=new B.TransformNode('Candy prop source '+id,scene);art.parent=pivot;art.position.set(.12,.12,0);
   const result=await B.SceneLoader.ImportMeshAsync('', './', files[id], scene);
   // Babylon's synthetic glTF conversion root is unnecessary under a glTF joint.
   const all=[...new Set([...result.meshes,...(result.transformNodes||[])])];
   for(const node of all){if(node.name==='__root__'&&!node.parent){for(const child of node.getChildren())child.parent=art;node.dispose();}else if(!node.parent&&node.name!=='__root__')node.parent=art;}
   const renderable=result.meshes.filter(m=>m.name!=='__root__'&&m.getTotalVertices()>0);
   if(!renderable.length)throw new Error('Empty candy prop');
   for(const m of renderable){m.isPickable=false;m.receiveShadows=true;}
   models.set(id,mount);return mount;
  }catch(e){mount?.dispose();console.warn('Candy prop fallback',id,e);return null;}})();
  pending.set(id,promise);return promise;
 }
 function show(id){if(!id||!racer.cosmeticAnchor()){wanted=null;hide();return false;}
  if(wanted!==id){wanted=id;hide();status('Loading '+files[id].replace('X-Candy-','').replace('.glb','').replaceAll('-',' ')+'…');load(id).then(m=>{if(wanted!==id)return;if(!m){status('Preview unavailable · original art retained');return;}status('3D model ready');});}
  const m=models.get(id);if(!m)return false;if(active!==m){hide();active=m;m.setEnabled(true);status('3D model ready');}return true;
 }
 return {show,hide(){wanted=null;hide();},load};
};
})(globalThis);
