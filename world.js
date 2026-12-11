/* Procedural original artwork: no downloaded models or textures. */
window.XCandyWorld=function(B,scene){
 const V=B.Vector3, C=B.Color3, meshes=[],boxes=[];
 const mat=(name,hex)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(.13,.13,.13);return m;};
 const grass=mat('mint','#91d6ae'),path=mat('path','#f9d9ae'),pink=mat('pink','#ff75bc'),cyan=mat('cyan','#59dce9'),purple=mat('purple','#a978e0'),cream=mat('cream','#fff0dc'),choc=mat('chocolate','#986046'),green=mat('green','#68cba2'),gold=mat('gold','#f8ce73'),dark=mat('dark','#46315d');
 const put=(m,x,y,z,material,shadow=true)=>{m.position.set(x,y,z);m.material=material;if(shadow)meshes.push(m);return m;};
 const cube=(name,x,y,z,w,h,d,m,solid=false)=>{const mesh=put(B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),x,y,z,m);if(solid)boxes.push({x,z,w,d,bottom:y-h/2,top:y+h/2});return mesh;};
 const cyl=(name,x,y,z,h,d,m,tess=12,top=d)=>put(B.MeshBuilder.CreateCylinder(name,{height:h,diameterBottom:d,diameterTop:top,tessellation:tess},scene),x,y,z,m);
 const ball=(name,x,y,z,d,m)=>put(B.MeshBuilder.CreateSphere(name,{diameter:d,segments:8},scene),x,y,z,m);
 const ground=put(B.MeshBuilder.CreateGround('ground',{width:60,height:60},scene),0,0,0,grass,false);ground.receiveShadows=true;
 cube('path',0,.012,0,5,.024,46,path);cube('cross path',0,.014,5,44,.028,4,path);
 // Low platforms and chunky candy obstacles, with simple collision volumes.
 for(const [x,z,w,h,d,m] of [[-7,0,3,.65,3,pink],[-7,5,3,1.15,3,purple],[-7,10,3,1.65,3,cyan],[8,3,4,1,3,choc],[8,9,4,1.5,4,gold],[0,16,5,.7,3,purple],[13,-6,4,2.3,3,choc],[-14,-6,3,2,4,pink]]){const b=cube('candy block',x,h/2,z,w,h,d,m,true);b.receiveShadows=true;cube('icing',x,h+.035,z,w+.04,.07,d+.04,cream);}
 // Candy trees and lollipops. Trunks have simple solid collision volumes.
 for(let i=0;i<22;i++){const a=i*2.39996,r=19+(i%4)*1.5,x=Math.cos(a)*r,z=Math.sin(a)*r;const h=2.4+(i%3)*.35;const m=[pink,cyan,purple,gold,green][i%5];cyl('candy trunk',x,h/2,z,h,.62,cream,8);boxes.push({x,z,w:.62,d:.62,bottom:0,top:h});if(i%2){const lol=cyl('lollipop',x,h+.95,z,.42,2.55,m,16);lol.rotation.x=Math.PI/2;const stripe=cyl('lollipop center',x,h+.95,z-.24,.06,1.35,cream,16);stripe.rotation.x=Math.PI/2;}else{const tree=ball('gummy crown',x,h+.9,z,2.6,m);tree.scaling.y=1.25;}}
 // Small Sector X-inspired marker at the edge, just scenery for this version.
 cube('marker base',18,.25,16,4,.5,4,dark,true);const crystal=put(B.MeshBuilder.CreatePolyhedron('X crystal',{type:1,size:1.5},scene),18,2,16,cyan);crystal.scaling.y=1.4;
 // Decorative perimeter mountains, safely beyond the playable boundary.
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*39,z=Math.sin(a)*39;const h=7+(i%3)*2;cyl('mountain',x,h/2-1,z,h,13,[purple,pink,choc][i%3],5,0);}
 // Original placeholder character, built from low-poly shapes.
 const avatar=new B.TransformNode('avatar',scene),limbs=[];
 function part(name,x,y,z,w,h,d,m,round=false,parent=avatar){let mesh=round?B.MeshBuilder.CreateSphere(name,{diameter:1,segments:10},scene):B.MeshBuilder.CreateBox(name,{size:1},scene);mesh.parent=parent;mesh.position.set(x,y,z);mesh.scaling.set(w,h,d);mesh.material=m;meshes.push(mesh);return mesh;}
 const skin=mat('skin','#eab99c'),hood=mat('hood','#ef60af'),pants=mat('pants','#49335f');
 part('body',0,1.05,0,.69,.72,.42,hood,true);part('head',0,1.65,0,.62,.64,.59,skin,true);part('hair',0,1.87,-.03,.65,.25,.62,purple,true);part('eye L',-.11,1.68,.277,.055,.08,.035,dark,true);part('eye R',.11,1.68,.277,.055,.08,.035,dark,true);part('backpack',0,1.12,-.29,.46,.49,.22,cyan,true);
 for(const side of [-1,1]){const arm=new B.TransformNode('arm',scene);arm.parent=avatar;arm.position.set(side*.42,1.35,0);part('sleeve',0,-.23,0,.20,.47,.20,hood,true,arm);part('hand',0,-.49,0,.19,.2,.19,skin,true,arm);const leg=new B.TransformNode('leg',scene);leg.parent=avatar;leg.position.set(side*.19,.78,0);part('leg',0,-.32,0,.27,.64,.28,pants,true,leg);part('shoe',0,-.65,.07,.29,.22,.43,cyan,true,leg);limbs.push({side,arm,leg});}
 return {avatar,limbs,boxes,meshes,crystal};
};
