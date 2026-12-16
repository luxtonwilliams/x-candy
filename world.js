/* X Candy V0.9.8: Candy Bot character. Original rig and solid volumes preserved. */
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
 // Sugar Platform: shared baked art, with the original collision geometry and height.
 function platformTexture(name,w,h,paint){const t=new B.DynamicTexture(name,{width:w,height:h},scene,true);const c=t.getContext();paint(c,w,h);t.update();return t;}
 function rounded(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
 function fillRound(c,x,y,w,h,r,color){rounded(c,x,y,w,h,r);c.fillStyle=color;c.fill();}
 const candyTop=platformTexture('sugar platform top',512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#ff9ddd');g.addColorStop(.45,'#f64cab');g.addColorStop(1,'#c91e73');c.fillStyle=g;c.fillRect(0,0,w,h);
  fillRound(c,27,27,458,458,27,'#c52c84');
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=33+i*89,y=33+j*89;const tile=c.createLinearGradient(x,y,x,y+84);tile.addColorStop(0,'#ff8ace');tile.addColorStop(1,'#e93392');fillRound(c,x,y,83,83,9,tile);c.strokeStyle='#ffaddc';c.lineWidth=2;rounded(c,x+2,y+2,79,79,8);c.stroke();}
  c.strokeStyle='#ffdbf0';c.lineWidth=5;rounded(c,10,10,492,492,36);c.stroke();
  c.lineCap='round';c.strokeStyle='#fff8fd';c.lineWidth=35;c.beginPath();c.moveTo(182,182);c.lineTo(330,330);c.moveTo(330,182);c.lineTo(182,330);c.stroke();
  const colors=['#21bce9','#ffd054','#bc73ee','#f7f2dc','#ff6a6d'];
  for(let k=0;k<44;k++){const edge=k%4,u=43+(k*97%426),v=12+(k*11%13);const x=edge===0?u:edge===1?512-v:edge===2?u:v,y=edge===0?v:edge===1?u:edge===2?512-v:u;c.save();c.translate(x,y);c.rotate((k*1.73)%Math.PI);fillRound(c,-10,-4,20,8,4,colors[k%colors.length]);c.restore();}
 });
 const candySide=platformTexture('sugar platform sides',512,256,(c,w,h)=>{
  const chocolate=c.createLinearGradient(0,0,0,h);chocolate.addColorStop(0,'#a95b45');chocolate.addColorStop(.6,'#693020');chocolate.addColorStop(1,'#3e1d26');c.fillStyle=chocolate;c.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){c.strokeStyle='rgba(255,190,139,.13)';c.lineWidth=2;c.beginPath();c.moveTo(0,88+i*13);c.lineTo(w,88+i*13);c.stroke();}
  const icing=c.createLinearGradient(0,0,0,105);icing.addColorStop(0,'#ffb1e4');icing.addColorStop(.45,'#ff68c2');icing.addColorStop(1,'#d83b91');c.fillStyle=icing;c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,47);for(let k=16;k>=0;k--){const x=k*32;c.quadraticCurveTo(x+16,40+(k%3)*17,x,48+(k%4===1?39:0));}c.closePath();c.fill();
  const colors=['#26c6ed','#ffdc55','#ab6bea','#ff7a80'];for(let k=0;k<14;k++){c.save();c.translate(12+k*38,15+k%3*8);c.rotate(k*1.7);fillRound(c,-8,-4,16,8,4,colors[k%4]);c.restore();}
  fillRound(c,146,127,220,52,22,'#301e35');fillRound(c,159,137,194,32,15,'#197d9f');fillRound(c,169,145,174,16,8,'#80f5ff');
  fillRound(c,12,214,488,18,9,'#df459a');fillRound(c,19,216,474,5,2,'#ffb4e0');
 });
 const candyGlow=platformTexture('sugar platform light mask',512,256,(c,w,h)=>{c.fillStyle='#000000';c.fillRect(0,0,w,h);fillRound(c,159,137,194,32,15,'#075e8a');fillRound(c,169,145,174,16,8,'#48d9ef');});
 const sugarTop=mat('sugar platform frosting','#ffffff',.26);sugarTop.diffuseTexture=candyTop;
 const sugarSide=mat('sugar platform chocolate','#ffffff',.18);sugarSide.diffuseTexture=candySide;sugarSide.emissiveTexture=candyGlow;sugarSide.emissiveColor=C.FromHexString('#ffffff');
 for(const [x,z,w,h,d] of [[-7,0,3,.65,3],[-7,5,3,1.15,3],[-7,10,3,1.65,3],[8,3,4,1,3],[8,9,4,1.5,4],[0,16,5,.7,3],[13,-6,4,2.3,3],[-14,-6,3,2,4]]){
  const b=cube('candy block',x,h/2,z,w,h,d,sugarSide,true);b.receiveShadows=true;
  // The top art is a separate horizontal surface, just above the original box.
  const top=put(B.MeshBuilder.CreateGround('sugar platform X frosting',{width:w, height:d},scene),x,h+.002,z,sugarTop,false);top.receiveShadows=true;top.isPickable=false;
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
 // Candy Bot: reference-inspired glossy robot on the original articulated rig.
 // Joint offsets and shoe contact surfaces are deliberately identical to V0.2.1.
 const avatar=new B.TransformNode('avatar',scene),rig=new B.TransformNode('animation rig',scene);rig.parent=avatar;
 // Keep the original palette keys for saved Locker outfits, but give the default bot its own materials.
 const skin=mat('skin','#fff5e5',.31),hood=mat('hood','#f43879',.48),pants=mat('pants','#202a40',.28),hair=mat('hair','#ff407b',.5);
 const botCyan=mat('cyan','#129caf',.48),botPink=mat('pink','#f74783',.48),botBerry=mat('berry','#a91f50',.37),botCream=mat('cream','#fff6df',.33);
 botCream.backFaceCulling=false;
 const visor=mat('robot visor','#101a31',.58),metal=mat('robot metal','#75899c',.45),rubber=mat('robot rubber','#222d43',.14),light=mat('robot light','#4de8fa',.38);light.emissiveColor=C.FromHexString('#24b5d7');
 const reflection=mat('robot visor highlight','#7899b8',.4),blush=mat('robot cheek','#ec527d',.3);
 function joint(name,x,y,z,parent=rig){const t=new B.TransformNode(name,scene);t.parent=parent;t.position.set(x,y,z);return t;}
 function mount(mesh,x,y,z,m,parent){mesh.parent=parent;mesh.position.set(x,y,z);mesh.material=m;mesh.isPickable=false;meshes.push(mesh);return mesh;}
 function part(name,x,y,z,w,h,d,m,round=false,parent=rig){const mesh=round?B.MeshBuilder.CreateSphere(name,{diameter:1,segments:16},scene):B.MeshBuilder.CreateBox(name,{size:1},scene);mount(mesh,x,y,z,m,parent);mesh.scaling.set(w,h,d);return mesh;}
 function disc(name,x,y,z,d,h,m,parent,axis='y'){const mesh=mount(B.MeshBuilder.CreateCylinder(name,{height:h,diameter:d,tessellation:20},scene),x,y,z,m,parent);if(axis==='x')mesh.rotation.z=Math.PI/2;else if(axis==='z')mesh.rotation.x=Math.PI/2;return mesh;}
 function stripe(name,parent,m,rx,ry,rz,y0){ // thin curved helmet stripe, conforming to the shell
  const positions=[],indices=[],normals=[],n=24;
  for(let j=0;j<=n;j++){const t=-1.38+j*2.76/n;for(const a of [-.145,.145]){positions.push(rx*Math.sin(a),y0+ry*Math.cos(t)*Math.cos(a),rz*Math.sin(t)*Math.cos(a));}}
  for(let j=0;j<n;j++){const k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
  B.VertexData.ComputeNormals(positions,indices,normals);const mesh=new B.Mesh(name,scene),data=new B.VertexData();Object.assign(data,{positions,indices,normals});data.applyToMesh(mesh);mount(mesh,0,0,0,m,parent);return mesh;
 }
 const torso=joint('torso',0,.79,0);
 part('robot torso core',0,.28,0,.64,.67,.42,pants,true,torso);
 part('white chest armor',0,.32,.045,.66,.57,.43,skin,true,torso);
 for(const s of [-1,1]){part('cyan side armor',s*.265,.28,0,.17,.42,.35,botCyan,true,torso);part('chest seam',s*.19,.29,.225,.036,.25,.024,botCyan,true,torso);}
 part('lower torso',0,.075,0,.48,.18,.35,botCyan,true,torso);part('waist belt',0,.035,0,.57,.13,.39,pants,true,torso);
 part('belt buckle',0,.035,.202,.19,.09,.045,metal,true,torso);
 for(let j=0;j<3;j++)part('belt status light',(j-1)*.047,.035,.227,.027,.042,.012,[light,botPink,botCream][j],true,torso);
 for(const s of [-1,1])part('belt candy capsule',s*.20,.04,.192,.13,.12,.07,botPink,true,torso);
 disc('chest emblem border',0,.33,.26,.24,.034,botPink,torso,'z');disc('chest emblem inset',0,.33,.283,.18,.024,visor,torso,'z');
 for(const a of [-.72,.72]){const bar=part('X chest emblem',0,.33,.30,.031,.13,.017,botCream,false,torso);bar.rotation.z=a;}
 const head=joint('head pivot',0,.72,0,torso);
 disc('neck joint',0,-.10,0,.30,.19,pants,head);disc('neck cyan collar',0,-.13,0,.37,.09,botCyan,head);disc('neck trim',0,-.078,0,.33,.025,metal,head);
 part('pink helmet shell',0,.15,0,.65,.61,.61,hair,true,head);
 stripe('cream helmet stripe',head,botCream,.335,.315,.315,.15);
 part('helmet lower bumper',0,-.015,.025,.57,.17,.53,botBerry,true,head);
 part('visor gasket',0,.16,.205,.61,.35,.28,metal,true,head);
 part('dark curved visor',0,.16,.235,.585,.32,.265,visor,true,head);
 // Face features are emissive rather than depending on a bright external light.
 for(const s of [-1,1]){
  part('cyan robot eye',s*.116,.177,.358,.055,.107,.021,light,true,head);
  part('eye glint',s*.116-.009,.207,.371,.016,.028,.009,botCream,true,head);
  for(let j=0;j<2;j++){const cheek=part('pink cheek mark',s*(.158+j*.026),.11,.349-j*.012,.012,.034,.013,blush,true,head);cheek.rotation.z=-.30;}
  disc('ear housing',s*.309,.15,-.015,.31,.12,pants,head,'x');disc('ear metallic ring',s*.376,.15,-.015,.27,.045,metal,head,'x');disc('ear cyan ring',s*.406,.15,-.015,.225,.027,light,head,'x');disc('ear center',s*.424,.15,-.015,.162,.025,visor,head,'x');
 }
 part('visor smile',0,.097,.372,.075,.017,.016,light,true,head);const gleam=part('visor soft reflection',-.205,.247,.32,.072,.032,.018,reflection,true,head);gleam.rotation.z=.35;
 part('robot backpack',0,.31,-.29,.48,.48,.23,pants,true,torso);part('backpack casing',0,.31,-.38,.42,.42,.18,botCyan,true,torso);part('backpack center',0,.31,-.47,.24,.27,.045,botPink,true,torso);
 for(const s of [-1,1]){part('backpack side canister',s*.225,.30,-.29,.12,.30,.15,skin,true,torso);part('backpack indicator',s*.11,.34,-.50,.034,.11,.021,light,true,torso);}
 part('hip connector',0,.785,0,.58,.24,.36,pants,true,rig);
 const limbs=[];
 for(const side of [-1,1]){
  const arm=joint('shoulder',side*.32,.50,0,torso);
  part('shoulder joint',0,0,0,.25,.24,.25,pants,true,arm);part('pink shoulder armor',side*.023,-.012,0,.31,.30,.30,hood,true,arm);part('shoulder cream trim',0,-.095,0,.262,.085,.25,botCream,true,arm);
  part('upper arm armor',0,-.155,0,.22,.25,.23,skin,true,arm);
  const elbow=joint('elbow',0,-.25,0,arm);part('elbow joint',0,0,0,.21,.20,.21,pants,true,elbow);part('forearm white armor',0,-.10,0,.235,.25,.24,skin,true,elbow);part('cyan forearm gauntlet',0,-.155,0,.25,.15,.25,botCyan,true,elbow);part('wrist trim',0,-.217,0,.19,.055,.19,botCream,true,elbow);part('glove',0,-.29,0,.18,.17,.18,rubber,true,elbow);
  part('wrist panel',side*.024,-.135,.12,.094,.10,.03,pants,true,elbow);part('wrist display',side*.024,-.135,.14,.060,.068,.017,light,true,elbow);
  const leg=joint('hip',side*.17,.78,0);part('hip joint',0,0,0,.27,.24,.27,pants,true,leg);part('white thigh shell',0,-.15,0,.27,.33,.28,skin,true,leg);part('cyan hip armor',side*.065,-.10,0,.17,.23,.27,botCyan,true,leg);
  const knee=joint('knee',0,-.34,0,leg);part('knee joint',0,0,0,.24,.25,.24,pants,true,knee);part('cream knee guard',0,-.01,.117,.25,.235,.12,botCream,true,knee);part('pink knee pad',0,-.01,.165,.18,.18,.075,hood,true,knee);
  part('cyan shin shell',0,-.17,0,.23,.31,.24,botCyan,true,knee);part('shin white stripe',0,-.14,0,.235,.055,.245,skin,true,knee);part('ankle connector',0,-.30,.025,.21,.16,.22,pants,true,knee);
  // Preserve the original shoe dimensions and floor-contact envelope.
  part('shoe',0,-.30,.075,.28,.17,.41,skin,true,knee);part('sole',0,-.371,.075,.29,.065,.42,rubber,true,knee);part('boot cyan sole trim',0,-.352,.075,.285,.025,.414,botCyan,true,knee);part('pink toe cap',0,-.288,.167,.255,.115,.225,hood,true,knee);part('pink boot cuff',0,-.235,.02,.25,.07,.25,botPink,true,knee);part('boot side light',side*.134,-.29,.00,.025,.075,.075,light,true,knee);
  limbs.push({side,arm,elbow,leg,knee});
 }
 // Lightweight radial contact shadow for both quality modes; never a solid object.
 const shadowTex=new B.DynamicTexture('contact texture',{width:128,height:128},scene,true);const sc=shadowTex.getContext();const grad=sc.createRadialGradient(64,64,6,64,64,62);grad.addColorStop(0,'rgba(255,255,255,.85)');grad.addColorStop(.45,'rgba(255,255,255,.5)');grad.addColorStop(1,'rgba(255,255,255,0)');sc.fillStyle=grad;sc.fillRect(0,0,128,128);shadowTex.hasAlpha=true;shadowTex.update();
 const contactMat=mat('contact shadow','#342748',0);contactMat.disableLighting=true;contactMat.emissiveColor=C.FromHexString('#342748');contactMat.opacityTexture=shadowTex;contactMat.alpha=.4;contactMat.disableDepthWrite=true;
 const contact=put(B.MeshBuilder.CreateGround('contact shadow',{width:1,height:1},scene),0,.04,0,contactMat,false);contact.isPickable=false;
 return {avatar,rig,torso,head,limbs,boxes,meshes,crystal,contact,contactMat};
};
