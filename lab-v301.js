/* X Candy Lab V1, static decorative environment. Native geometry; meters. */
(function(root){'use strict';
 const X=19,Z=19.5,Y=-.125;
 // Babylon's GLTF import flips X; a half turn places the storefront toward the street.
 const point=(x,z)=>({x:X+x,z:Z-z});
 const boxes=[],steps=[];
 function solid(x,z,w,d,bottom,top,name){const p=point(x,z),b={...p,w,d,bottom:Math.max(0,bottom+Y),top:top+Y,name};boxes.push(b);return b;}
 for(const k of [-1,1])solid(k*6.84,0,.96,10.35,0,4.38,'Lab side wall');
 solid(0,-5.06,14.4,.66,0,4.38,'Lab rear wall');
 for(const k of [-1,1]){
  solid(k*4.445,5.06,5.51,.68,0,4.38,'Lab front facade');
  solid(k*1.715,4.225,.21,1.75,.14,3.42,'Lab open door');
 }
 solid(0,5.04,3.38,.66,3.3,4.38,'Lab entrance header');
 solid(0,-4.5,5.3,1,0,3.87,'Lab back display');
 for(const x of [-4.7,4.7])for(const z of [2.2,-1.6])solid(x,z,1.6,2.7,.14,2.28,'Lab display counter');
 // Three strips approximate the round central island without enlarging the aisle obstacle.
 solid(0,0,2,.85,.14,2.08,'Lab central display');
 for(const k of [-1,1])solid(0,k*.69,1.42,.53,.14,2.08,'Lab central display');
 solid(0,0,14.02,10.02,3.99,4.60,'Lab roof');
 solid(0,-.74,4.10,3.16,4.60,5.24,'Lab skylight');
 // External staircase on the east side keeps the roof reachable.
 for(let i=0;i<7;i++){const b={x:27.86,z:12.7+i*1.76,w:1.7,d:1.74,bottom:0,top:.62*(i+1),name:'Lab roof step'};steps.push(b);boxes.push(b);}
 const layout={name:'X CANDY LAB',kind:'lab',x:X,z:Z,w:14.6,d:10.7,height:5.75+Y,color:'#7dc9bd',accent:'#277d80',roof:'#ef87b1',steps,parts:[],counters:[],spawn:{...point(0,8.4),y:0,yaw:0}};
 const api={layout,boxes,point,near:(x,z,r=10)=>Math.hypot(x-X,z-Z)<=r,inside:(x,z)=>Math.abs(x-X)<6.35&&Math.abs(z-Z)<4.94};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}root.XCandyLab=api;
 api.create=function(B,scene){
  const master=new B.TransformNode('xCandy Lab site',scene),model=new B.TransformNode('xCandy Lab native model',scene),placeholder=new B.TransformNode('Lab loading shell',scene);
  model.parent=master;placeholder.parent=master;model.position.set(X,Y,Z);model.rotation.y=Math.PI;
  const cream=new B.StandardMaterial('Lab loading shell cream',scene),pink=new B.StandardMaterial('Lab loading roof',scene);cream.diffuseColor=B.Color3.FromHexString('#ecdfc6');pink.diffuseColor=B.Color3.FromHexString('#e887b3');
  for(const b of boxes){if(b.name==='Lab roof step')continue;const m=B.MeshBuilder.CreateBox(b.name+' preview',{width:b.w,height:b.top-b.bottom,depth:b.d},scene);m.parent=placeholder;m.position.set(b.x,(b.bottom+b.top)/2,b.z);m.material=b.name==='Lab roof'||b.name==='Lab skylight'?pink:cream;m.isPickable=false;}
  let enabled=false,state='idle',islandMode=false,wanted=false;
  function sync(){master.setEnabled(enabled);model.setEnabled(enabled&&wanted&&state==='ready');placeholder.setEnabled(enabled&&(!wanted||state!=='ready'));}
  async function load(){if(state!=='idle')return;state='loading';try{
   const c=await B.SceneLoader.LoadAssetContainerAsync('./','xCandy-Lab-V1.glb',scene);
   if(!c.meshes.some(m=>m.getTotalVertices()>0)){c.dispose();throw Error('Empty Lab GLB');}
   for(const l of c.lights||[])l.setEnabled(false);
   c.addAllToScene();
   const nodes=[...new Set([...c.meshes,...(c.transformNodes||[])])];
   for(const n of nodes)if(!n.parent)n.parent=model;
   for(const m of c.meshes){m.isPickable=false;m.receiveShadows=true;}
   for(const mat of c.materials||[])if('maxSimultaneousLights' in mat)mat.maxSimultaneousLights=2;
   for(const n of nodes){n.computeWorldMatrix?.(true);n.freezeWorldMatrix?.();}
   state='ready';
  }catch(e){state='failed';console.warn('Lab native model unavailable',e);}finally{sync();}}
  function setEnabled(on,island=false){enabled=!!on;islandMode=!!island;wanted=enabled&&!islandMode;sync();if(wanted)void load();}
  function update(p,radius){if(!enabled)return;const want=!islandMode||Math.hypot(p.x-X,p.z-Z)<radius+(wanted?12:0);if(want!==wanted){wanted=want;sync();}if(wanted)void load();}
  sync();return{setEnabled,update,status:()=>state};
 };
})(globalThis);
