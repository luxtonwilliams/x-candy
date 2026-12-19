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
  const master=new B.TransformNode('xCandy streetlights',scene);let enabled=false,islandMode=false;
  const groups=new Map(),states=new Map(),entries=[];
  // Tiny matching silhouettes remain visible beyond detailed-model range.
  function material(name,color,glow=false){const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=B.Color3.FromHexString('#303346');if(glow)m.emissiveColor=B.Color3.FromHexString('#b3eeee');return m;}
  const navy=material('Distant streetlight navy','#24334a'),gold=material('Distant streetlight gold','#e2b567'),teal=material('Distant streetlight teal','#46b8b2'),glow=material('Distant streetlight glass','#d6f4fb',true);
  function cylinder(root,name,h,diam,y,mat){const m=B.MeshBuilder.CreateCylinder(name,{height:h,diameter:diam,tessellation:8},scene);m.parent=root;m.position.y=y;m.material=mat;m.isPickable=false;return m;}
  function globe(root,y,w,h){const m=B.MeshBuilder.CreateSphere('Distant lamp globe',{diameter:1,segments:6},scene);m.parent=root;m.position.y=y;m.scaling.set(w,h,w);m.material=glow;m.isPickable=false;}
  for(const p of points){
   const mount=new B.TransformNode('Streetlight mount '+p.variant,scene);mount.parent=master;mount.position.set(p.x,p.y,p.z);mount.rotation.y=p.yaw;mount.scaling.setAll(p.scale);
   const proxy=new B.TransformNode('Streetlight distant silhouette',scene),detail=new B.TransformNode('Streetlight native detail',scene);proxy.parent=detail.parent=mount;detail.setEnabled(false);
   const v=variants[p.variant],h=v.height;
   cylinder(proxy,'Lamp plinth',.18,v.base,.09,navy);cylinder(proxy,'Lamp base trim',.08,v.base*.8,.22,gold);
   if(p.variant==='Bollard'){cylinder(proxy,'Bollard body',.72,v.pole,.53,teal);globe(proxy,.93,.45,.30);cylinder(proxy,'Bollard cap',.10,.49,1.10,navy);}
   else{cylinder(proxy,'Lamp column',h-.83,v.pole,(h-.83)/2+.20,navy);cylinder(proxy,'Lamp collar',.12,v.pole*1.5,h-.65,gold);globe(proxy,h-.39,p.variant==='Avenue'?.66:.55,.57);cylinder(proxy,'Lamp cap',.13,p.variant==='Avenue'?.74:.61,h-.08,teal);}
   const e={p,mount,proxy,detail,wanted:false,loaded:false};entries.push(e);if(!groups.has(p.variant))groups.set(p.variant,[]);groups.get(p.variant).push(e);
  }
  function sync(e){e.detail.setEnabled(enabled&&e.wanted&&e.loaded);e.proxy.setEnabled(enabled&&(!e.wanted||!e.loaded));}
  async function load(variant,es){
   if(states.has(variant))return;states.set(variant,'loading');
   try{
    const c=await B.SceneLoader.LoadAssetContainerAsync('./',variants[variant].file,scene);
    if(!c.meshes.some(m=>m.getTotalVertices()>0)){c.dispose();throw Error('Empty streetlight GLB');}
    for(const light of c.lights||[])light.setEnabled(false);
    for(const mat of c.materials||[])if('maxSimultaneousLights' in mat)mat.maxSimultaneousLights=2;
    for(let i=0;i<es.length;i++){
     const e=es[i],entry=c.instantiateModelsToScene(n=>n+'#'+variant+i,false,{doNotInstantiate:false});
     for(const n of entry.rootNodes){
      n.parent=e.detail;
      for(const node of [n,...(n.getDescendants?.(false)||[])]){
       if(node.getClassName?.().endsWith('Light'))node.setEnabled(false);
       if('isPickable' in node){node.isPickable=false;node.receiveShadows=true;}
      }
     }
     e.loaded=true;sync(e);
    }
    states.set(variant,{state:'ready',container:c});
   }catch(e){states.set(variant,'failed');console.warn('Streetlight asset unavailable',variant,e);}
  }
  function update(p,radius){if(!enabled)return;for(const e of entries){const want=Math.hypot(p.x-e.p.x,p.z-e.p.z)<radius+(e.wanted?9:0);if(want!==e.wanted){e.wanted=want;sync(e);}if(want)void load(e.p.variant,groups.get(e.p.variant));}}
  function setEnabled(on,island=false){enabled=!!on;islandMode=!!island;master.setEnabled(enabled);for(const e of entries){e.wanted=enabled&&!islandMode;sync(e);}if(enabled&&!islandMode)for(const [variant,es] of groups)void load(variant,es);}
  master.setEnabled(false);return{setEnabled,update,status:()=>Array.from(states.values()).some(v=>v==='failed')?'failed':groups.size===Array.from(states.values()).filter(v=>v?.state==='ready').length?'ready':'loading'};
 };
})(globalThis);
