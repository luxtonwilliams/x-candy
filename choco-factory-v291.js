/* X Candy Choco Factory, supplied GLB. Original GLB is z-up mesh data
 * with node transforms converting to glTF Y-up; Babylon converts X handedness.
 * Local coordinates below are the model's plan coordinates: front +Z.
 */
(function(root){'use strict';
 const X=22,Z=-29,S=1.5,Y=-.3*S+.03;
 const point=(x,z)=>({x:X-x*S,z:Z+z*S});
 const local=(x,z)=>({x:(X-x)/S,z:(z-Z)/S});
 const boxes=[],shell=[];
 function solid(x0,z0,x1,z1,y0,y1,name,face=false){
   const p=point((x0+x1)/2,(z0+z1)/2),b={...p,w:(x1-x0)*S,d:(z1-z0)*S,bottom:Math.max(0,y0*S+Y),top:y1*S+Y,name};
   boxes.push(b);if(face)shell.push(b);return b;
 }
 // Static structure proxies match actual material components; preserve all three doors.
 solid(-9,-6.98,9,-6.62,.3,5.5,'rear wall',true);
 solid(-9,-6.8,-8.64,6.8,.3,5.4,'main side wall',true);
 solid(8.64,-6.8,9,6.8,.25,3.95,'annex side wall',true);
 for(const [a,b,h] of [[-9,-7,5.65],[-3.4,-1.2,5.65],[2.4,4.5,5.65],[4.5,5.7,4.2],[7.6,9,4.2]])solid(a,6.62,b,6.98,.3,h,'front wall',true);
 solid(-7,6.62,-3.4,6.98,4.3,5.65,'door header',true);
 solid(-1.2,6.62,2.4,6.98,4.3,5.65,'door header',true);
 solid(5.7,6.62,7.6,6.98,3.1,4.2,'annex header',true);
 solid(4.22,-6.8,4.57,0,.3,5.1,'partition wall',true);
 solid(4.22,3,4.57,6.8,.3,5.1,'partition wall',true);
 solid(4.22,0,4.57,3,4.2,5.2,'partition header',true);
 solid(-9.05,-6.97,4.60,6.97,5.65,7.25,'main roof',true);
 solid(4.38,-7.02,9.12,7.02,4.09,4.41,'annex roof',true);
 solid(-7.22,-5.32,-5.98,-4.08,5.69,10.81,'chimney',true);
 solid(-4.32,-5.32,-3.08,-4.08,5.69,12.01,'chimney',true);
 for(const z of [-4.3,-1,2.7])solid(5.46,z-1.24,7.94,z+1.24,4.4,7.2,'roof vat',true);
 // Room furnishings (connected material components of the supplied GLB).
 solid(-6.65,-5.55,-4.35,-3.25,.32,2.61,'mixing vat');
 solid(-6.65,-2.95,-4.35,-.65,.32,2.61,'mixing vat');
 solid(-.45,-5.6,1.55,2.4,.3,1.32,'chocolate conveyor');
 for(const [x,z] of [[-7.4,4.3],[2.8,-4.4],[3,-5.4],[6.7,-5.4]])solid(x-.48,z-.48,x+.48,z+.48,.3,1.14,'ingredient crate');
 solid(2.92,-3.15,3.68,-2.25,.3,2.2,'control station');
 const site={minX:4.5,maxX:40,minZ:-48,maxZ:-12};
 const cityGround={minX:-30,maxX:40,minZ:-48,maxZ:30};
 const layout={name:'Choco Factory',x:X,z:Z,scale:S,y:Y,w:18.3*S,d:15.1*S,spawn:{x:X-.6*S,z:Z+10.6*S,y:0,yaw:Math.PI},street:{x:(4.5+X)/2,z:-14.5,w:X-4.5+1,d:4.2},forecourt:{x:X,z:-16.6,w:29,d:5.3},boxes};
 // Expand the flat Sugar City plot and blend its outside edge into island terrain.
 function flatWeight(x,z){const dx=Math.max(0,cityGround.minX-x,x-cityGround.maxX),dz=Math.max(0,cityGround.minZ-z,z-cityGround.maxZ),d=Math.hypot(dx,dz),t=Math.max(0,Math.min(1,d/9));return 1-t*t*(3-2*t);}
 function reserved(x,z,p=0){return x>=site.minX-p&&x<=site.maxX+p&&z>=site.minZ-p&&z<=site.maxZ+p;}
 function inside(x,z){const p=local(x,z);return Math.abs(p.x)<8.64&&p.z>-6.62&&p.z<6.62;}
 function near(x,z,r=23){return Math.hypot(x-X,z-Z)<=r;}
 const api={layout,point,local,flatWeight,reserved,inside,near,cityGround};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
 root.XCandyChocoFactory=api;
 root.XCandyChocoFactory.create=function(B,scene){
   const master=new B.TransformNode('Choco Factory site',scene),fallback=new B.TransformNode('Choco Factory fallback',scene),model=new B.TransformNode('Choco Factory imported model',scene);
   fallback.parent=master;model.parent=master;model.position.set(X,Y,Z);model.scaling.setAll(S);model.setEnabled(false);
   const mat=(name,color)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.09,.09,.09);return m;};
   const cocoa=mat('factory cocoa','#814732'),cream=mat('factory trim','#ead1a2'),roof=mat('factory roof','#59352f'),candy=mat('moving pralines','#b56b3b');
   function block(name,x,y,z,w,h,d,m,parent){const q=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.parent=parent;q.position.set(x,y,z);q.material=m;q.isPickable=false;return q;}
   for(const b of shell)block('factory fallback '+b.name,b.x,(b.bottom+b.top)/2,b.z,b.w,b.top-b.bottom,b.d,b.name.includes('roof')?roof:cocoa,fallback);
   block('chocolate factory base',X,.012,Z,18*S,.024,14*S,cream,fallback);
   const transit=new B.TransformNode('decorative conveyor candies',scene);transit.parent=master;transit.setEnabled(false);
   const pieces=Array.from({length:7},(_,i)=>{const p=point(1.25,-5+i);const m=block('moving decorative chocolate',p.x,1.13*S+Y,p.z,.26*S,.22*S,.38*S,candy,transit);return m;});
   let enabled=false,loading=false,loaded=false,failed=false,phase=0;
   function sync(){master.setEnabled(enabled);fallback.setEnabled(enabled&&!loaded);model.setEnabled(enabled&&loaded);transit.setEnabled(false);}
   async function load(){if(loaded||loading||failed)return;loading=true;try{
     const r=await B.SceneLoader.ImportMeshAsync('', './','xcandy-choco-factory-v29.glb',scene);
     const all=[...new Set([...r.meshes,...(r.transformNodes||[])])];for(const n of all)if(!n.parent)n.parent=model;
     const visible=r.meshes.filter(m=>m.getTotalVertices()>0);if(!visible.length)throw Error('Empty factory GLB');
     for(const m of visible){m.isPickable=false;m.receiveShadows=true;}
     loaded=true;
   }catch(e){failed=true;console.warn('Choco Factory model unavailable; landmark fallback used.',e);}finally{loading=false;sync();}}
   function setEnabled(on){enabled=!!on;sync();if(enabled)load();}
   function animate(dt,p){const on=enabled&&loaded&&near(p.x,p.z,75);transit.setEnabled(on);if(!on)return;phase=(phase+dt*.85)%7.2;for(let i=0;i<pieces.length;i++){const q=point(1.25,-5.1+(phase+i*1.03)%7.2);pieces[i].position.x=q.x;pieces[i].position.z=q.z;}}
   sync();return {setEnabled,animate,status:()=>failed?'fallback':loaded?'ready':loading?'loading':'waiting',loaded:()=>loaded,layout};
 };
})(globalThis);
