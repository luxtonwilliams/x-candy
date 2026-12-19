/* Reusable native Lantern, Avenue and Bollard props. No per-prop shadow maps. */
(function(root){'use strict';
 const variants={
  Lantern:{file:'xCandy-Streetlight-Lantern.glb',height:4.05264,base:.70,pole:.26},
  Avenue:{file:'xCandy-Streetlight-Avenue.glb',height:4.465,base:.85,pole:.32},
  Bollard:{file:'xCandy-Streetlight-Bollard.glb',height:1.15,base:.61,pole:.45}
 };
 // Existing six positions, plus a pair of low lights at the new Lab forecourt.
 const placements=[
  {x:-7,z:2,y:0,variant:'Avenue',scale:.8,yaw:Math.PI/2},
  {x:7,z:2,y:0,variant:'Avenue',scale:.8,yaw:-Math.PI/2},
  {x:-7,z:10,y:0,variant:'Lantern',scale:.85,yaw:Math.PI/2},
  {x:7,z:10,y:0,variant:'Lantern',scale:.85,yaw:-Math.PI/2},
  {x:-7,z:-18,y:0,variant:'Lantern',scale:.85,yaw:Math.PI/2},
  {x:7,z:-18,y:0,variant:'Lantern',scale:.85,yaw:-Math.PI/2},
  {x:15,z:11,y:.025,variant:'Bollard',scale:1,yaw:Math.PI},
  {x:23,z:11,y:.025,variant:'Bollard',scale:1,yaw:Math.PI}
 ];
 function collisions(p){const t=variants[p.variant],s=p.scale,base=p.y;return [
  {x:p.x,z:p.z,w:t.base*s,d:t.base*s,bottom:base,top:base+.23*s,name:'Streetlight base'},
  {x:p.x,z:p.z,w:t.pole*s,d:t.pole*s,bottom:base+.23*s,top:base+(p.variant==='Bollard'?1.15:t.height-.50)*s,name:'Streetlight pole'}
 ];}
 const api={variants,placements,collisions};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}root.XCandyStreetlights=api;
 api.create=function(B,scene,points=placements){
  const master=new B.TransformNode('xCandy streetlights',scene);let enabled=false;
  const groups=new Map(),states=new Map();
  for(const p of points){if(!groups.has(p.variant))groups.set(p.variant,[]);groups.get(p.variant).push(p);}
  async function load(variant,ps){
   if(states.has(variant))return;states.set(variant,'loading');
   try{
    const c=await B.SceneLoader.LoadAssetContainerAsync('./',variants[variant].file,scene);
    if(!c.meshes.some(m=>m.getTotalVertices()>0)){c.dispose();throw Error('Empty streetlight GLB');}
    // Reuse shared mesh and material resources; imported emissive globes remain visible.
    for(const light of c.lights||[])light.setEnabled(false);
    for(const mat of c.materials||[])if('maxSimultaneousLights' in mat)mat.maxSimultaneousLights=2;
    for(let i=0;i<ps.length;i++){
     const p=ps[i],mount=new B.TransformNode('Streetlight '+variant+' '+i,scene);mount.parent=master;mount.position.set(p.x,p.y,p.z);mount.rotation.y=p.yaw;mount.scaling.setAll(p.scale);
     const entry=c.instantiateModelsToScene(n=>n+'#'+variant+i,false,{doNotInstantiate:false});
     for(const n of entry.rootNodes){
      n.parent=mount;
      for(const node of [n,...(n.getDescendants?.(false)||[])]){
       if(node.getClassName?.().endsWith('Light'))node.setEnabled(false);
       if('isPickable' in node){node.isPickable=false;node.receiveShadows=true;}
      }
     }
    }
    // Retain the asset container to own the shared source resources until scene disposal.
    states.set(variant,{state:'ready',container:c});
   }catch(e){states.set(variant,'failed');console.warn('Streetlight asset unavailable',variant,e);}
  }
  function setEnabled(on){enabled=!!on;master.setEnabled(enabled);if(enabled)for(const [variant,ps] of groups)void load(variant,ps);}
  master.setEnabled(false);return{setEnabled,status:()=>Array.from(states.values()).some(v=>v==='failed')?'failed':groups.size===Array.from(states.values()).filter(v=>v?.state==='ready').length?'ready':'loading'};
 };
})(globalThis);
