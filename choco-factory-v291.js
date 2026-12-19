/* X Candy Choco Factory, supplied GLB. Original GLB is z-up mesh data
 * with node transforms converting to glTF Y-up; Babylon converts X handedness.
 * Local coordinates below are the model's plan coordinates: front +Z.
 */
(function(root){'use strict';
 const X=22,Z=-29,S=1.5,Y=-.32*S+.03;
 const point=(x,z)=>({x:X-x*S,z:Z+z*S});
 const local=(x,z)=>({x:(X-x)/S,z:(z-Z)/S});
 const boxes=[],shell=[];
 function solid(x0,z0,x1,z1,y0,y1,name,face=false){
   const p=point((x0+x1)/2,(z0+z1)/2),b={...p,w:(x1-x0)*S,d:(z1-z0)*S,bottom:Math.max(0,y0*S+Y),top:y1*S+Y,name};
   boxes.push(b);if(face)shell.push(b);return b;
 }
 // V3 collision layout
 solid(-8.8,-7.03,8.8,-6.61,.26,4.95,'rear wall',true);
 solid(-8.8,-7.03,3.5,-6.61,4.95,7.12,'rear upper wall',true);
 solid(-8.8,-6.7,-8.38,6.7,.26,7.11,'main side wall',true);
 solid(8.38,-6.7,8.8,6.7,.27,4.95,'annex side wall',true);
 for(const [a,b,h] of [[-8.8,-3.65,7.12],[-1.45,3.5,7.12],[3.5,4.24,4.84],[7.73,8.8,4.84]])solid(a,6.62,b,7.04,.26,h,'front wall',true);
 solid(-3.65,6.62,-1.45,7.04,3.02,7.12,'main door header',true);
 solid(4.24,6.62,7.73,7.04,3.05,4.84,'annex header',true);
 solid(3.14,-6.65,3.5,.2,.28,7.12,'partition wall',true);
 solid(3.14,3,3.5,6.65,.28,7.12,'partition wall',true);
 solid(3.14,.2,3.5,3,3.42,7.12,'partition header',true);
 solid(-8.93,-6.58,3.63,7.05,7.12,9.48,'main roof',true);
 solid(3.41,-6.97,8.89,6.97,4.84,5.09,'annex roof',true);
 for(const [a,b,h] of [[-7.01,-5.89,12],[-5.06,-3.94,11.15]])solid(a,-5.16,b,-4.04,7.2,h,'chimney',true);
 for(const z of [-4.1,-1.35])solid(5.47,z-.83,7.13,z+.83,5.11,7.44,'roof vat',true);
 for(const z of [-4.7,-2.2])solid(-7,z-1,-5,z+1,.32,2.48,'mixing vat');
 solid(-.8,-5.2,.8,.8,.32,1.31,'chocolate conveyor');
 for(const [x,z] of [[7.5,-4.9],[4.7,-4.9],[1.5,-5.8]])solid(x-.53,z-.53,x+.53,z+.53,.29,1.29,'ingredient crate');
 const site={minX:4.5,maxX:40,minZ:-48,maxZ:-12};
 const cityGround={minX:-30,maxX:40,minZ:-48,maxZ:30};
 const layout={name:'Choco Factory',x:X,z:Z,scale:S,y:Y,w:18.3*S,d:15.1*S,spawn:{x:X+2.55*S,z:Z+10.6*S,y:0,yaw:Math.PI},street:{x:(4.5+X)/2,z:-14.5,w:X-4.5+1,d:4.2},forecourt:{x:X,z:-16.6,w:29,d:5.3},boxes};
 // Expand the flat Sugar City plot and blend its outside edge into island terrain.
 function flatWeight(x,z){const dx=Math.max(0,cityGround.minX-x,x-cityGround.maxX),dz=Math.max(0,cityGround.minZ-z,z-cityGround.maxZ),d=Math.hypot(dx,dz),t=Math.max(0,Math.min(1,d/9));return 1-t*t*(3-2*t);}
 function reserved(x,z,p=0){return x>=site.minX-p&&x<=site.maxX+p&&z>=site.minZ-p&&z<=site.maxZ+p;}
 function inside(x,z){const p=local(x,z);return Math.abs(p.x)<8.38&&p.z>-6.62&&p.z<6.62;}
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
   const pieces=Array.from({length:7},(_,i)=>{const p=point(0,-5+i*.8);const m=block('moving decorative chocolate',p.x,1.43*S+Y,p.z,.26*S,.22*S,.38*S,candy,transit);return m;});
   // V2.9.3: lightweight production gallery details.
   const decor=new B.TransformNode('Factory production details',scene);decor.parent=master;decor.setEnabled(false);
   const brass=mat('factory brass','#d9a35a'),dark=mat('machine steel','#36404a'),white=mat('warm lamp','#ffe1a1'),stripe=mat('floor safety stripe','#e5b34b'),green=mat('status green','#63e9a4');
   white.emissiveColor=B.Color3.FromHexString('#ffd18a');green.emissiveColor=B.Color3.FromHexString('#39bc75');
   function detail(name,x,y,z,w,h,d,m){const p=point(x,z);return block(name,p.x,y*S+Y,p.z,w*S,h*S,d*S,m,decor);}
   const lamps=[];
   for(const z of [-4,2,5]){for(const x of [-4,1.8]){detail('ceiling lamp mount',x,6.55,z,1.25,.12,.48,dark);detail('warm ceiling panel',x,6.45,z,1.12,.12,.36,white);}}
   for(const z of [-3,3]){detail('annex ceiling lamp',6,4.55,z,1.3,.12,.45,white);}
   for(const [x,z,y] of [[-3,-1,4.8],[6,0,3.7]]){const p=point(x,z);const l=new B.PointLight('warm factory light',new B.Vector3(p.x,y*S+Y,p.z),scene);l.parent=master;l.diffuse=B.Color3.FromHexString('#ffe0b4');l.intensity=.65;l.range=13;l.setEnabled(false);lamps.push(l);}
   const rotors=[];
   for(const z of [-4.7,-2.2]){const p=point(-6,z);const pivot=new B.TransformNode('mixing motor rotor',scene);pivot.parent=decor;pivot.position.set(p.x,2.67*S+Y,p.z);block('rotating mixer crossbar',0,0,0,1.25*S,.14*S,.18*S,brass,pivot);block('rotating mixer crossbar',0,0,0,.18*S,.14*S,1.25*S,brass,pivot);rotors.push(pivot);}
   const rollers=[];
   for(let i=0;i<9;i++){const p=point(0,-5+i*.65);const r=B.MeshBuilder.CreateCylinder('conveyor roller',{height:1.35*S,diameter:.16*S,tessellation:10},scene);r.parent=decor;r.position.set(p.x,1.34*S+Y,p.z);r.rotation.z=Math.PI/2;r.material=dark;r.isPickable=false;rollers.push(r);}
   for(const x of [-1.1,1.1])for(let i=0;i<12;i++)detail('floor lane marking',x,.34,-5.5+i*.55,.09,.015,.28,stripe);
   const indicators=[];
   for(const z of [-4.7,-2.2]){detail('machine control panel',-5.2,1.9,z,.12,.45,.55,dark);indicators.push(detail('machine status lamp',-5.12,2.02,z,.09,.12,.12,green));}
   for(const x of [-7,-5,-3,-1,1]){detail('rear wall copper pipe',x,3.7,-6.48,.12,.12,.12,brass);}
   detail('rear wall copper manifold',-3,3.7,-6.48,8,.13,.13,brass);
   let clock=0;
   let enabled=false,loading=false,loaded=false,failed=false,phase=0;
   function sync(){master.setEnabled(enabled);fallback.setEnabled(enabled&&!loaded);model.setEnabled(enabled&&loaded);transit.setEnabled(false);decor.setEnabled(false);for(const l of lamps)l.setEnabled(false);}
   async function load(){if(loaded||loading||failed)return;loading=true;try{
     const r=await B.SceneLoader.ImportMeshAsync('', './','xcandy-choco-factory-v292.glb',scene);
     const all=[...new Set([...r.meshes,...(r.transformNodes||[])])];for(const n of all)if(!n.parent)n.parent=model;
     const visible=r.meshes.filter(m=>m.getTotalVertices()>0);if(!visible.length)throw Error('Empty factory GLB');
     for(const m of visible){m.isPickable=false;m.receiveShadows=true;}
     for(const l of lamps)l.includedOnlyMeshes=[...visible,...decor.getChildMeshes(),...transit.getChildMeshes()];
     loaded=true;
   }catch(e){failed=true;console.warn('Choco Factory model unavailable; landmark fallback used.',e);}finally{loading=false;sync();}}
   function setEnabled(on){enabled=!!on;sync();if(enabled)load();}
   function animate(dt,p){const on=enabled&&loaded&&near(p.x,p.z,75);transit.setEnabled(on);decor.setEnabled(on);for(const l of lamps)l.setEnabled(on);if(!on)return;clock+=Math.min(dt,.1);for(const r of rotors)r.rotation.y=clock*1.8;for(const r of rollers)r.rotation.x=clock*3;for(let i=0;i<indicators.length;i++)indicators[i].setEnabled(Math.sin(clock*3+i)>-.65);phase=(phase+dt*.85)%5.6;for(let i=0;i<pieces.length;i++){const q=point(0,-5.0+(phase+i*.8)%5.6);pieces[i].position.x=q.x;pieces[i].position.z=q.z;}}
   sync();return {setEnabled,animate,status:()=>failed?'fallback':loaded?'ready':loading?'loading':'waiting',loaded:()=>loaded,layout};
 };
})(globalThis);
