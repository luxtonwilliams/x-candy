/* X Candy V2.9.6 — native V3 Coliseum campus. All placement in island world meters. */
(function(root){'use strict';
 const boxes=typeof module!=='undefined'&&module.exports?require('./coliseum-collisions-v296.js'):root.XCandyColiseumBoxes;
 const X=-1,Z=-109,S=.48,Y=.025-.18*S, point=(x,z)=>({x:X-x*S,z:Z+z*S});
 const bounds={minX:X-84*S,maxX:X+84*S,minZ:Z-66*S,maxZ:Z+86*S};
 const spawn={...point(0,77),y:0,yaw:Math.PI},arena=point(0,-13);
 const layout={name:'xCandy Coliseum',x:X,z:Z,scale:S,w:147.752*S,d:105.576*S,height:29.423*S,bounds,spawn,arena};
 function reserved(x,z,p=0){return x>=bounds.minX-p&&x<=bounds.maxX+p&&z>=bounds.minZ-p&&z<=bounds.maxZ+p;}
 function flatWeight(x,z){const dx=Math.max(bounds.minX-x,0,x-bounds.maxX),dz=Math.max(bounds.minZ-z,0,z-bounds.maxZ),d=Math.max(0,Math.hypot(dx,dz)-2.5),t=Math.min(1,d/2.5);return 1-t*t*(3-2*t);}
 function near(x,z,r=10){return reserved(x,z,r);}
 const api={layout,boxes,point,reserved,flatWeight,near};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}root.XCandyColiseum=api;
 api.create=function(B,scene){
  const master=new B.TransformNode('xCandy Coliseum campus',scene);
  const building=new B.TransformNode('Coliseum building V3',scene),site=new B.TransformNode('Coliseum landscape V3',scene);
  for(const node of [building,site]){node.parent=master;node.position.set(X,Y,Z);node.scaling.setAll(S);node.setEnabled(false);}
  master.setEnabled(false);
  let enabled=false,siteWanted=false;
  const parts=[
   {root:building,file:'xCandy-Coliseum-V3-Building.glb',state:'idle'},
   {root:site,file:'xCandy-Coliseum-V3-Landscape.glb',state:'idle'}
  ];
  function sync(){master.setEnabled(enabled);building.setEnabled(enabled&&parts[0].state==='ready');site.setEnabled(enabled&&siteWanted&&parts[1].state==='ready');}
  async function load(part){
   if(part.state!=='idle')return;part.state='loading';
   try{
    const c=await B.SceneLoader.LoadAssetContainerAsync('./',part.file,scene);
    if(!c.meshes.some(m=>m.getTotalVertices()>0)){c.dispose();throw Error('Empty Coliseum model');}
    // Campus uses the existing island daylight. Keep the author's emissive fixtures
    // but don't activate 32 costly local point lights or independent shadow maps.
    for(const l of c.lights||[])l.setEnabled(false);
    c.addAllToScene();
    const nodes=[...new Set([...(c.meshes||[]),...(c.transformNodes||[])])];
    for(const n of nodes)if(!n.parent)n.parent=part.root;
    for(const m of c.meshes){m.isPickable=false;m.receiveShadows=true;}
    for(const mat of c.materials||[])if('maxSimultaneousLights' in mat)mat.maxSimultaneousLights=2;
    for(const n of nodes){n.computeWorldMatrix?.(true);n.freezeWorldMatrix?.();}
    part.state='ready';
   }catch(e){part.state='failed';console.warn('Coliseum asset unavailable:',part.file,e);}
   finally{sync();}
  }
  function setEnabled(on){enabled=!!on;siteWanted=false;sync();if(enabled)void load(parts[0]);}
  function update(p,radius=155){if(!enabled)return;const d=Math.hypot(p.x-X,p.z-Z);const want=d<radius+(siteWanted?25:0);if(want!==siteWanted){siteWanted=want;sync();}if(siteWanted)void load(parts[1]);}
  function status(){return parts.some(p=>p.state==='failed')?'failed':parts.every(p=>p.state==='ready')?'ready':'loading';}
  return{setEnabled,update,status};
 };
})(globalThis);
