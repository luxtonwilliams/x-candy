/* X Candy V0.2.1: original procedural art. All solid volumes match V0.1. */
window.XCandyWorld=function(B,scene){
 const V=B.Vector3,C=B.Color3,meshes=[],boxes=[];
 const mat=(name,hex,shine=.12)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(shine,shine,shine);return m;};
 const grass=mat('mint','#92d9b3'),path=mat('wafer path','#f9d9ae'),pink=mat('pink','#ff75bc',.23),cyan=mat('cyan','#59dce9',.23),purple=mat('purple','#a978e0',.23),cream=mat('cream','#fff0dc'),choc=mat('chocolate','#986046'),green=mat('green','#68cba2'),gold=mat('gold','#f8ce73'),dark=mat('dark','#46315d'),white=mat('white','#fffaff'),berry=mat('berry','#c53c8b'),mint=mat('mint detail','#d2f4dd');
 const put=(m,x,y,z,material,shadow=true)=>{m.position.set(x,y,z);m.material=material;if(shadow)meshes.push(m);return m;};
 const cube=(name,x,y,z,w,h,d,m,solid=false,shadow=true)=>{const mesh=put(B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),x,y,z,m,shadow);if(solid)boxes.push({x,z,w,d,bottom:y-h/2,top:y+h/2});return mesh;};
 const cyl=(name,x,y,z,h,d,m,tess=12,top=d,shadow=true)=>put(B.MeshBuilder.CreateCylinder(name,{height:h,diameterBottom:d,diameterTop:top,tessellation:tess},scene),x,y,z,m,shadow);
 const ball=(name,x,y,z,d,m,shadow=true)=>put(B.MeshBuilder.CreateSphere(name,{diameter:d,segments:8},scene),x,y,z,m,shadow);
 // A single baked texture adds sprinkles, mint patches and wafer crumbs without extra draw calls.
 const terrain=new B.DynamicTexture('mint terrain',{width:1024,height:1024},scene,true);const ctx=terrain.getContext();
 ctx.fillStyle='#91cfad';ctx.fillRect(0,0,1024,1024);let seed=671;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<360;i++){const x=rnd()*1024,y=rnd()*1024,r=7+rnd()*25;ctx.fillStyle=i%2?'rgba(255,255,215,.12)':'rgba(41,136,104,.08)';ctx.beginPath();ctx.ellipse(x,y,r,r*.64,rnd()*Math.PI,0,Math.PI*2);ctx.fill();}
 const sprinkles=['#f0b2cc','#f5d999','#d1b8ea','#69bda4','#b4e3d1'];
 for(let i=0;i<840;i++){const x=rnd()*1024,y=rnd()*1024;ctx.save();ctx.translate(x,y);ctx.rotate(rnd()*Math.PI);ctx.fillStyle=sprinkles[i%5];ctx.fillRect(-2,-.8,2+rnd()*5,1.5+rnd()*1.2);ctx.restore();}terrain.update();grass.diffuseTexture=terrain;grass.diffuseColor=C.FromHexString('#ffffff');grass.specularColor=new C(0,0,0);
 const ground=put(B.MeshBuilder.CreateGround('ground',{width:60,height:60},scene),0,0,0,grass,false);ground.receiveShadows=true;
 // Split the intersection so no nearly coplanar surfaces overlap.
 const paths=[cube('path south',0,.012,-10,5,.024,26,path,false,false),cube('path north',0,.012,15,5,.024,16,path,false,false),cube('cross path',0,.012,5,44,.024,4,path,false,false)];for(const m of paths)m.receiveShadows=true;
 // Flat wafer path borders and colorful inlays. No new collision surfaces.
 for(let i=-20;i<=20;i+=4){if(Math.abs(i-5)<3.4)continue;for(const s of [-1,1]){cube('wafer edge',s*2.36,.029,i,.15,.025,2.5,cream,false,false);if(Math.abs(i-5)>3)cube('path inlay',s*1.35,.031,i,.25,.02,.25,i%8===0?pink:cyan,false,false);}}
 // Original platforms, same geometry and collision boxes.
 for(const [x,z,w,h,d,m] of [[-7,0,3,.65,3,pink],[-7,5,3,1.15,3,purple],[-7,10,3,1.65,3,cyan],[8,3,4,1,3,choc],[8,9,4,1.5,4,gold],[0,16,5,.7,3,purple],[13,-6,4,2.3,3,choc],[-14,-6,3,2,4,pink]]){
  const b=cube('candy block',x,h/2,z,w,h,d,m,true);b.receiveShadows=true;const icingH=.07;b.scaling.y=(h-icingH)/h;b.position.y=(h-icingH)/2;const icing=cube('icing',x,h-icingH/2,z,w+.04,icingH,d+.04,cream);icing.receiveShadows=true;
  for(let j=-1;j<=1;j++){cube('icing stripe',x+j*w/4,h*.63,z-d/2-.012,w*.12,h*.15,.025,j===0?white:cream,false,false);}
 }
 // Original tree positions/trunk collision; improved candy crowns and wafer rings.
 for(let i=0;i<22;i++){const a=i*2.39996,r=19+(i%4)*1.5,x=Math.cos(a)*r,z=Math.sin(a)*r;const h=2.4+(i%3)*.35;const m=[pink,cyan,purple,gold,green][i%5];cyl('candy trunk',x,h/2,z,h,.62,cream,8);boxes.push({x,z,w:.62,d:.62,bottom:0,top:h});
  for(let j=1;j<4;j++)cyl('trunk stripe',x,h*j/4,z,.13,.625,m,8,.625,false);
  if(i%2){const lol=cyl('lollipop',x,h+.95,z,.42,2.55,m,20);lol.rotation.x=Math.PI/2;
   for(const s of [-1,1]){const stripe=cyl('lollipop center',x,h+.95,z+s*.24,.06,1.55,cream,18);stripe.rotation.x=Math.PI/2;const dot=cyl('lollipop heart',x,h+.95,z+s*.28,.035,.77,m,14);dot.rotation.x=Math.PI/2;}
  }else{const tree=ball('gummy crown',x,h+.9,z,2.6,m);tree.scaling.y=1.25;const tip=ball('gummy highlight',x-.45,h+1.6,z-.55,.65,cream,false);tip.scaling.set(1.1,.7,.45);}
 }
 // Sector X landmark and non-solid luminous details.
 const marker=cube('marker base',18,.25,16,4,.5,4,dark,true);marker.receiveShadows=true;const crystal=put(B.MeshBuilder.CreatePolyhedron('X crystal',{type:1,size:1.5},scene),18,2,16,cyan);crystal.scaling.y=1.4;
 const glow=mat('crystal light','#39d9ed');glow.emissiveColor=C.FromHexString('#227f91');crystal.material=glow;
 for(let j=0;j<4;j++){const a=j*Math.PI/2;cube('marker light',18+Math.cos(a)*1.5,.515,16+Math.sin(a)*1.5,.45,.03,.45,glow,false,false);}
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*39,z=Math.sin(a)*39;const h=7+(i%3)*2;// Two matching non-overlapping cone sections, with the join at half height.
  cyl('mountain',x,h*.25-1,z,h*.5,13,[purple,pink,choc][i%3],5,6.5,false);cyl('mountain frosting',x,h*.75-1,z,h*.5,6.5,cream,5,0,false);}
 // Stylized sky clouds beyond the player boundary.
 for(let i=0;i<5;i++){const a=i*1.27;for(let j=0;j<3;j++){const cloud=ball('sky puff',Math.cos(a)*45+j*2,13+(i%2)*3,Math.sin(a)*45,4.5,white,false);cloud.scaling.set(1.5,.55,1);}}
 // Original Sugar Runner character: articulated rig, hoodie, backpack and sneakers.
 const avatar=new B.TransformNode('avatar',scene),rig=new B.TransformNode('animation rig',scene);rig.parent=avatar;
 const skin=mat('skin','#eab99c'),hood=mat('hood','#ef60af'),pants=mat('pants','#49335f'),hair=mat('hair','#7750bb');
 function joint(name,x,y,z,parent=rig){const t=new B.TransformNode(name,scene);t.parent=parent;t.position.set(x,y,z);return t;}
 function part(name,x,y,z,w,h,d,m,round=false,parent=rig){let mesh=round?B.MeshBuilder.CreateSphere(name,{diameter:1,segments:10},scene):B.MeshBuilder.CreateBox(name,{size:1},scene);mesh.parent=parent;mesh.position.set(x,y,z);mesh.scaling.set(w,h,d);mesh.material=m;meshes.push(mesh);return mesh;}
 const torso=joint('torso',0,.79,0);part('hoodie',0,.28,0,.69,.68,.43,hood,true,torso);part('waistband',0,.035,0,.53,.15,.37,berry,true,torso);part('hood',0,.56,-.13,.48,.36,.38,berry,true,torso);
 const head=joint('head pivot',0,.72,0,torso);part('neck',0,-.095,0,.23,.29,.23,skin,true,head);part('collar',0,.57,0,.34,.17,.32,berry,true,torso);part('face',0,.15,0,.59,.58,.56,skin,true,head);part('hair cap',0,.35,-.04,.61,.27,.58,hair,true,head);const fringe=part('fringe',-.12,.30,.22,.35,.15,.14,hair,true,head);fringe.rotation.z=.28;
 for(const s of [-1,1]){part('eye',s*.11,.16,.268,.055,.075,.035,dark,true,head);part('eye shine',s*.11+.01,.18,.284,.018,.018,.013,white,true,head);part('ear',s*.29,.14,0,.12,.19,.13,skin,true,head);}
 part('smile',0,.055,.276,.12,.025,.015,berry,true,head);
 part('backpack',0,.31,-.32,.49,.53,.24,dark,true,torso);part('backpack panel',0,.31,-.43,.37,.40,.09,cyan,true,torso);part('backpack badge',0,.35,-.48,.12,.12,.035,pink,true,torso);
 for(const s of [-1,1]){part('strap',s*.19,.32,.2,.065,.38,.045,dark,true,torso);part('drawstring',s*.065,.4,.216,.025,.18,.03,cream,true,torso);}
 const badge1=part('X badge',0,.22,.22,.045,.16,.025,cream,false,torso);badge1.rotation.z=.65;const badge2=part('X badge',0,.22,.22,.045,.16,.025,cream,false,torso);badge2.rotation.z=-.65;
 part('hip connector',0,.785,0,.58,.24,.36,pants,true,rig);
 const limbs=[];
 for(const side of [-1,1]){const arm=joint('shoulder',side*.32,.50,0,torso);part('shoulder connector',0,0,0,.26,.25,.26,hood,true,arm);part('upper sleeve',0,-.12,0,.23,.33,.23,hood,true,arm);const elbow=joint('elbow',0,-.25,0,arm);part('elbow connector',0,0,0,.21,.22,.21,hood,true,elbow);part('forearm',0,-.11,0,.20,.29,.21,hood,true,elbow);part('cuff',0,-.21,0,.19,.085,.19,berry,true,elbow);part('hand',0,-.29,0,.18,.17,.18,skin,true,elbow);
  const leg=joint('hip',side*.17,.78,0);part('hip joint',0,0,0,.27,.24,.27,pants,true,leg);part('thigh',0,-.17,0,.27,.40,.28,pants,true,leg);const knee=joint('knee',0,-.34,0,leg);part('knee connector',0,0,0,.24,.25,.24,pants,true,knee);part('shin',0,-.17,0,.23,.39,.24,pants,true,knee);part('ankle connector',0,-.30,.025,.21,.16,.22,pants,true,knee);part('shoe',0,-.30,.075,.28,.17,.41,cyan,true,knee);part('sole',0,-.371,.075,.29,.065,.42,white,true,knee);part('shoe stripe',0,-.255,.155,.2,.045,.08,cream,true,knee);limbs.push({side,arm,elbow,leg,knee});}
 // Lightweight radial contact shadow for both quality modes; never a solid object.
 const shadowTex=new B.DynamicTexture('contact texture',{width:128,height:128},scene,true);const sc=shadowTex.getContext();const grad=sc.createRadialGradient(64,64,6,64,64,62);grad.addColorStop(0,'rgba(255,255,255,.85)');grad.addColorStop(.45,'rgba(255,255,255,.5)');grad.addColorStop(1,'rgba(255,255,255,0)');sc.fillStyle=grad;sc.fillRect(0,0,128,128);shadowTex.hasAlpha=true;shadowTex.update();
 const contactMat=mat('contact shadow','#342748',0);contactMat.disableLighting=true;contactMat.emissiveColor=C.FromHexString('#342748');contactMat.opacityTexture=shadowTex;contactMat.alpha=.4;contactMat.disableDepthWrite=true;
 const contact=put(B.MeshBuilder.CreateGround('contact shadow',{width:1,height:1},scene),0,.04,0,contactMat,false);contact.isPickable=false;
 return {avatar,rig,torso,head,limbs,boxes,meshes,crystal,contact,contactMat};
};
