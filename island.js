/* Candy Island foundation: deterministic terrain, named districts, scenery and map. */
(function(root){'use strict';
 const LIMIT=245,GRID=2.5,SIZE=500,RIVER=55,regions=[
 {name:'Sugar City',x:0,z:0,color:'#85c9aa',kind:'city'},
 {name:'Gummy Grove',x:150,z:110,color:'#66bd83',kind:'gummy'},
 {name:'Chocolate Cliffs',x:-150,z:65,color:'#b48972',kind:'choco'},
 {name:'Frozen Frosting',x:0,z:175,color:'#d8eff8',kind:'snow'},
 {name:'Lollipop Woods',x:-150,z:-110,color:'#e9a7ce',kind:'lollipop'},
 {name:'Jelly Junction',x:-65,z:-118,color:'#b6a5df',kind:'jelly'},
 {name:'Caramel Coast',x:0,z:-190,color:'#e8c387',kind:'coast'},
 {name:'Sector X',x:150,z:-90,color:'#a397d9',kind:'lab'}];
 const roads=[[-150,-110,-150,65],[-150,65,0,65],[0,-190,0,175],[-150,-110,0,-110],[0,110,150,110],[150,-90,150,110],[0,-90,150,-90],[-65,-118,-65,-110],[-65,-110,0,-110]];
 const bridges=[-90,110],rail={min:-85,max:-52,z:-95};
 const grottoSites=[{x:-120,z:42,kind:"choco"},{x:-28,z:147,kind:"snow"}];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
 const distance=(x,z,r)=>Math.hypot(x-r.x,z-r.z),nearest=(x,z)=>regions.reduce((a,b)=>distance(x,z,a)<=distance(x,z,b)?a:b);
 function roadDistance(x,z){return Math.min(...roads.map(([a,b,c,d])=>Math.hypot(x-clamp(x,Math.min(a,c),Math.max(a,c)),z-clamp(z,Math.min(b,d),Math.max(b,d)))));}
 function coastEdge(x,z){const a=Math.atan2(z,x);return Math.max(Math.abs(x),Math.abs(z))+.24*Math.min(Math.abs(x),Math.abs(z))+5*Math.sin(5*a)+4*Math.cos(9*a);}
 // The river meanders through the eastern valley. Near the city it stays outside the old city footprint.
 function riverCenter(z){return RIVER+5*Math.sin(z/33)+smooth(35,85,Math.abs(z))*(13*Math.sin(z/43)+5*Math.sin(z/19));}
 function riverWidth(z){return 7.8+1.3*Math.sin(z/30)+.7*Math.cos(z/17);}
 function riverDistance(x,z){return Math.abs(x-riverCenter(z));}
 function ridge(x,z,cx,cz,amplitude,sx,sz,angle){const dx=x-cx,dz=z-cz,c=Math.cos(angle),s=Math.sin(angle),u=(dx*c+dz*s)/sx,v=(-dx*s+dz*c)/sz;const d=u*u+v*v;return amplitude*Math.exp(-d)*(1+.12*Math.sin(u*7+v*3)+.07*Math.cos(v*9-u*4));}
 function baseHeight(x,z){if(Math.max(Math.abs(x),Math.abs(z))<=35)return 0;let h=(2.8*Math.sin(x*.035)*Math.cos(z*.029)+2.6*Math.cos(z*.033)+4.5)*smooth(35,65,Math.max(Math.abs(x),Math.abs(z)));const r=nearest(x,z);// Overlapping, asymmetric ridges form real terrain peaks, valleys and shoulders rather than props.
 for(const q of [[-184,97,36,29,43,-.44],[-159,119,23,22,31,.6],[-119,104,21,21,33,-.55],[-51,187,33,25,37,-.65],[-24,200,27,21,27,.55],[28,196,29,19,34,-.38],[123,153,8,35,31,.3],[-120,-155,7,38,29,.1]])h+=ridge(x,z,...q);
 if(r.kind==='snow'||r.kind==='choco'){const w=smooth(6,25,h);h+=w*(1.7*Math.sin(x*.19+z*.12)+1.2*Math.cos(z*.23-x*.08)+.7*Math.sin(x*.37+z*.28));}
 h=Math.max(0,h)*smooth(5,18,roadDistance(x,z));const edge=coastEdge(x,z);h=h*(1-smooth(205,231,edge))-2.2*smooth(218,242,edge);const river=riverDistance(x,z),width=riverWidth(z),bridge=Math.min(...bridges.map(a=>Math.abs(z-a)));if(river<width+12){const f=1-smooth(width,width+12,river);const bed=-1.95+.13*Math.sin(z*.07);h=h*(1-f)+f*(bed*smooth(5,11,bridge)+.32*(1-smooth(5,11,bridge)));}return h;}
 const heightCache=new Map();
 function raw(x,z){const key=(x+1000)*2001+z+1000;if(heightCache.has(key))return heightCache.get(key);let h=baseHeight(x,z);for(const p of pads.concat(grottoSites)){const d=Math.hypot(x-p.x,z-p.z);if(d<13){const a=smooth(7,13,d);h=h*a+baseHeight(p.x,p.z)*(1-a);}}heightCache.set(key,h);return h;}
 // The height query uses the same two triangles as the visible terrain grid.
 function height(x,z){const a=Math.floor(x/GRID)*GRID,b=Math.floor(z/GRID)*GRID,u=(x-a)/GRID,v=(z-b)/GRID;const p=raw(a,b),q=raw(a+GRID,b),r=raw(a,b+GRID),s=raw(a+GRID,b+GRID);return u+v<=1?p+(q-p)*u+(r-p)*v:s+(r-s)*(1-u)+(q-s)*(1-v);}
 const pads=[{x:140,z:101},{x:163,z:124},{x:-65,z:-135},{x:-164,z:-101}];
 const chests=regions.flatMap(r=>r.kind==='city'?[]:[{x:r.x+14,z:r.z+12},{x:r.x-14,z:r.z-12}]);
 const towns=[{kind:'gummy',name:'Gummy Gardens'},{kind:'jelly',name:'Jelly Junction'},{kind:'lab',name:'X Plaza'},{kind:'coast',name:'Caramel Harbor'},{kind:'choco',name:'Cocoa Crossing'}];
 const core={towns,LIMIT,GRID,SIZE,RIVER,riverCenter,riverWidth,riverDistance,rail,coastEdge,regions,roads,bridges,raw,height,nearest,roadDistance,pads,chests};if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}root.XCandyIslandCore=core;
 root.XCandyIsland=function(B,scene,city){const C=B.Color3,tiles=[],groups=[],boxes=[],materials={};let enabled=false;
 function mat(hex,glow=false){const key=hex+glow;if(!materials[key]){const m=new B.StandardMaterial('island '+key,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(.06,.06,.06);if(glow)m.emissiveColor=m.diffuseColor.scale(.5);materials[key]=m;}return materials[key];}
 const terrainMat=mat('#ffffff'),cream=mat('#fff1db'),trunk=mat('#e9d1c0'),pink=mat('#ec79b6'),green=mat('#55be95'),purple=mat('#a47cda'),cyan=mat('#64e3ee',true),dark=mat('#59456e'),gold=mat('#efbd65'),brown=mat('#875b49'),water=mat('#75cadd');water.alpha=.83;water.diffuseColor=C.FromHexString('#438d99');water.specularColor=new C(.38,.47,.48);water.specularPower=36;terrainMat.backFaceCulling=false;
 // Tiled procedural surfaces; no external images or expensive reflection render pass.
 function texture(name,paint){const t=new B.DynamicTexture(name,{width:256,height:256},scene,true);const ctx=t.getContext();paint(ctx);t.update();t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;return t;}
 // Seamless multi-scale surface texture: subtle mineral and grass grain, not a flat pattern.
 const turfTex=texture('island natural ground',c=>{const im=c.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x*Math.PI/128,v=y*Math.PI/128;const grain=Math.sin(u*19+v*27)*Math.cos(u*31-v*17);const n=Math.sin(u*3+Math.cos(v*2))*Math.cos(v*4)+.5*Math.sin(u*8-v*6)+.22*grain;const k=Math.max(178,Math.min(255,233+n*13));const i=(y*256+x)*4;im.data[i]=k;im.data[i+1]=k;im.data[i+2]=k;im.data[i+3]=255;}c.putImageData(im,0,0);});terrainMat.diffuseTexture=turfTex;
 // Tileable wave pattern with broad and fine ripples. The texture moves slowly in world space.
 const rippleTex=texture('natural water ripples',c=>{const im=c.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x*Math.PI/128,v=y*Math.PI/128;const wave=Math.sin(v*9+Math.sin(u*3+v*2)*1.5)+.55*Math.sin(u*5-v*7)+.28*Math.cos(u*12+v*11);const crest=Math.max(0,wave-.75);const k=194+wave*12+crest*19;const i=(y*256+x)*4;im.data[i]=Math.min(255,k*.86);im.data[i+1]=Math.min(255,k*.98);im.data[i+2]=Math.min(255,k*1.05);im.data[i+3]=255;}c.putImageData(im,0,0);});rippleTex.uScale=3;rippleTex.vScale=68;water.diffuseTexture=rippleTex;
 // Blend adjacent biomes and shore/road colors without altering terrain heights.
 const palette={city:'#83c3a3',gummy:'#64ad7f',choco:'#ae8b71',snow:'#d2e5e9',lollipop:'#cc9bb9',jelly:'#aba1ce',coast:'#d9bc85',lab:'#9296bd'};
 const hues=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,C.FromHexString(v)]));
 const sand=C.FromHexString('#e5cba0'),road=C.FromHexString('#d8c29e'),bank=C.FromHexString('#a5ab80'),rock=C.FromHexString('#9a806b'),snow=C.FromHexString('#edf6fa'),bridgeColor=C.FromHexString('#ad815b');
 function tint(x,z,y){const r=nearest(x,z),d=distance(x,z,r);let rr=0,gg=0,bb=0,total=0;for(const q of regions){const w=1-smooth(0,45,distance(x,z,q)-d),c=hues[q.kind];rr+=c.r*w;gg+=c.g*w;bb+=c.b*w;total+=w;}let c=new C(rr/total,gg/total,bb/total);const mix=(a,b,t)=>new C(a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t);if(r.kind==='snow'||r.kind==='choco'){const slope=Math.hypot(raw(x+GRID,z)-raw(x-GRID,z),raw(x,z+GRID)-raw(x,z-GRID))/(2*GRID);const stone=C.FromHexString(r.kind==='snow'?'#87929c':'#826750');c=mix(c,stone,smooth(.35,1.05,slope)*.68);if(r.kind==='snow')c=mix(c,snow,smooth(19,39,y)*(1-smooth(.65,1.45,slope)*.65));else c=mix(c,rock,smooth(15,35,y)*.55);}const rv=riverDistance(x,z),rw=riverWidth(z),bd=Math.min(...bridges.map(b=>Math.abs(z-b)));c=mix(c,bank,(1-smooth(rw,rw+12,rv))*.86);c=mix(c,road,1-smooth(5,10,roadDistance(x,z)));if(rv<rw+5&&bd<8)c=mix(c,bridgeColor,(1-smooth(rw,rw+5,rv))*(1-smooth(5,8,bd)));c=mix(c,sand,smooth(204,222,coastEdge(x,z)));const shade=.96+.035*Math.sin(x*.13)*Math.cos(z*.09)+.025*Math.sin(x*.31+z*.21);return [c.r*shade,c.g*shade,c.b*shade,1];}
 const seaTex=rippleTex.clone();seaTex.uScale=70;seaTex.vScale=70;const sea=B.MeshBuilder.CreateGround('island surrounding sea',{width:1400,height:1400},scene);sea.position.set(0,-.52,0);sea.material=mat('#528aab');sea.material.diffuseTexture=seaTex;sea.material.specularColor=new C(.38,.47,.51);sea.material.specularPower=48;sea.isPickable=false;sea.setEnabled(false);
 function terrain(x0,z0){const positions=[],indices=[],colors=[],normals=[],uvs=[];const count=100/GRID+1;for(let j=0;j<count;j++)for(let i=0;i<count;i++){const x=x0+i*GRID,z=z0+j*GRID,y=raw(x,z);positions.push(x,y,z);uvs.push(x/10,z/10);colors.push(...tint(x,z,y));}for(let j=0;j<count-1;j++)for(let i=0;i<count-1;i++){if(Math.abs(x0+i*GRID+GRID/2)<30&&Math.abs(z0+j*GRID+GRID/2)<30)continue;const a=j*count+i,b=a+1,c=a+count,d=c+1;indices.push(a,c,b,b,c,d);}// Shared normals from the same elevation grid avoid lighting seams across chunks.
 for(let i=0;i<positions.length;i+=3){const x=positions[i],z=positions[i+2],dx=(raw(x+GRID,z)-raw(x-GRID,z))/(2*GRID),dz=(raw(x,z+GRID)-raw(x,z-GRID))/(2*GRID),l=Math.hypot(dx,1,dz);normals.push(-dx/l,1/l,-dz/l);}
 const data=new B.VertexData();Object.assign(data,{positions,indices,normals,colors,uvs});const m=new B.Mesh('island terrain '+x0+','+z0,scene);data.applyToMesh(m);m.material=terrainMat;m.receiveShadows=true;m.isPickable=false;m.setEnabled(false);tiles.push({x:x0+50,z:z0+50,m});}
 // Leave the 60m city ground clear of overlapping surfaces by omitting central terrain triangles.
 for(let z=-250;z<250;z+=100)for(let x=-250;x<250;x+=100)terrain(x,z);
 function group(x,z){const a={x,z,meshes:[],nearMeshes:[],farMeshes:[],boxes:[],on:false};groups.push(a);return a;}
 function put(g,m,x,y,z,material){m.position.set(x,y,z);m.material=material;m.isPickable=false;m.receiveShadows=true;m.setEnabled(false);g.meshes.push(m);return m;}
 function box(g,n,x,y,z,w,h,d,m){return put(g,B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),x,y,z,m);}
 function cylinder(g,n,x,y,z,h,bot,top,m,t=8){return put(g,B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:bot,diameterTop:top,tessellation:t},scene),x,y,z,m);}
 function sphere(g,n,x,y,z,d,m){return put(g,B.MeshBuilder.CreateSphere(n,{diameter:d,segments:8},scene),x,y,z,m);}
 function solid(g,x,z,w,d,bottom,top){const b={x,z,w,d,bottom,top};g.boxes.push(b);boxes.push(b);return b;}
 function tree(g,x,z,kind,i){const y=height(x,z),h=3.5+(i%3)*.6;const base=Math.min(y,height(x-.42,z),height(x+.42,z),height(x,z-.42),height(x,z+.42))-.18;const m=kind==='gummy'?green:kind==='snow'?cream:kind==='choco'?brown:[pink,purple,gold][i%3];cylinder(g,'candy trunk',x,(base+y+h)/2,z,y+h-base,.68,.6,trunk);solid(g,x,z,.68,.68,base,y+h);if(kind==='lollipop'){const m1=cylinder(g,'lollipop',x,y+h,z,.5,3.1,3.1,m,12);m1.rotation.x=Math.PI/2;const m2=cylinder(g,'lollipop center',x,y+h,z-.27,.06,1.5,1.5,cream,12);m2.rotation.x=Math.PI/2;}else if(kind==='snow'){const pine=mat('#8eabc0');cylinder(g,'frosted tree lower',x,y+h-.55,z,2.65,3.25,0,pine,9);cylinder(g,'frosted tree upper',x,y+h+.55,z,2.8,2.65,0,cream,9);}else{const leaves=kind==='gummy'?[mat('#559b78'),mat('#76ba8d'),mat('#8bc5a1')]:kind==='choco'?[brown,mat('#af8b6d'),mat('#9c715a')]:[m,mat('#d8a6c3'),mat('#b3a0d4')];const crown=sphere(g,'gummy crown',x,y+h,z,3.1,leaves[i%3]);crown.scaling.set(1.05+(i%3)*.08,.84+(i%4)*.12,.95);const a=i*2.39996;const tuft=sphere(g,'gummy crown accent',x+Math.cos(a)*.88,y+h+.48,z+Math.sin(a)*.88,2,leaves[(i+1)%3]);tuft.scaling.set(1,.83,.94);}}
 function footprintHeights(x,z,w,d){const samples=[];for(const a of [-1,0,1])for(const b of [-1,0,1])samples.push(height(x+a*w/2,z+b*d/2));return {low:Math.min(...samples),high:Math.max(...samples)};}
 function foundation(g,x,z,w,d,top,m){const low=Math.min(top-.25,footprintHeights(x,z,w,d).low-.3);box(g,'grounded foundation',x,(low+top)/2,z,w,top-low,d,m);solid(g,x,z,w,d,low,top);}
 function hut(g,x,z,m,roof){const y=footprintHeights(x,z,6,5).high+.03;foundation(g,x,z,6,5,y,brown);box(g,'candy kiosk',x,y+1.5,z,6,3,5,m);solid(g,x,z,6,5,y,y+3);box(g,'frosting roof',x,y+3.15,z,6.4,.3,5.4,roof);box(g,'candy window',x,y+1.8,z-2.53,2.4,1.25,.08,cyan);box(g,'door trim',x+1.7,y+1,z-2.55,1.1,2,.09,dark);}
 for(const r of regions){if(r.kind==='city')continue;const g=group(r.x,r.z);for(let i=0;i<(r.kind==='gummy'||r.kind==='lollipop'?46:24);i++){const a=i*2.39996,rad=13+Math.sqrt(i)*5.4,x=r.x+Math.cos(a)*rad,z=r.z+Math.sin(a)*rad;if(roadDistance(x,z)<7||riverDistance(x,z)<riverWidth(z)+12||coastEdge(x,z)>210||Math.max(Math.abs(x),Math.abs(z))<43||pads.some(p=>Math.hypot(x-p.x,z-p.z)<7)||chests.some(p=>Math.hypot(x-p.x,z-p.z)<6)||grottoSites.some(q=>Math.hypot(x-q.x,z-q.z)<13)||regions.some(q=>Math.hypot(x-q.x,z-q.z)<13)|| (Math.abs(z-rail.z)<4&&x>rail.min-3&&x<rail.max+3))continue;tree(g,x,z,r.kind,i);}const y=height(r.x,r.z);
 if(r.kind==='gummy'||r.kind==='lollipop'){hut(g,r.x+23,r.z+7,r.kind==='gummy'?green:pink,cream);hut(g,r.x-24,r.z-8,purple,cream);}
 if(r.kind==='snow'||r.kind==='choco')hut(g,r.x-20,r.z-10,r.kind==='snow'?cyan:brown,cream);
 if(r.kind==='jelly'){hut(g,r.x+20,r.z+12,purple,cream);for(let i=0;i<12;i++){const x=r.x-20+i*3,z=r.z+23;box(g,'licorice rail',x,height(x,z)+.35,z,3,.16,.32,dark);if(i%2===0)cylinder(g,'rail support',x,height(x,z)+.16,z,.32,.22,.22,purple);} }
 if(r.kind==='coast'){hut(g,r.x+22,r.z+12,gold,cream);for(let i=0;i<4;i++){const x=r.x-30+i*8,z=r.z-20,gy=height(x,z);cylinder(g,'candy parasol pole',x,gy+1.2,z,2.4,.12,.12,trunk);cylinder(g,'candy parasol',x,gy+2.5,z,.5,3,.15,i%2?pink:cyan);}}
 if(r.kind==='lab'){hut(g,r.x+23,r.z+12,dark,cyan);hut(g,r.x-22,r.z+8,purple,dark);const x=r.x+20,z=r.z-20,gy=height(x,z);cylinder(g,'Sector X plinth',x,gy+.5,z,1,5,4,dark);solid(g,x,z,4,4,gy,gy+1);put(g,B.MeshBuilder.CreatePolyhedron('Sector X crystal',{type:1,size:3},scene),x,gy+4,z,cyan);}
 // A distinct, visible skyline feature in every region. Keep the roads, rail, pads and loot sites clear.
 const footprint=5;let landmark=null;
 for(let j=0;j<12;j++){const a=.6+j*2.39996,x=r.x+Math.cos(a)*35,z=r.z+Math.sin(a)*35;
  if(roadDistance(x,z)<12||riverDistance(x,z)<riverWidth(z)+13||coastEdge(x,z)>211||grottoSites.some(p=>Math.hypot(x-p.x,z-p.z)<15)||pads.some(p=>Math.hypot(x-p.x,z-p.z)<12)||chests.some(p=>Math.hypot(x-p.x,z-p.z)<12)||boxes.some(b=>Math.abs(x-b.x)<b.w/2+footprint&&Math.abs(z-b.z)<b.d/2+footprint)||(Math.abs(z-rail.z)<8&&x>rail.min-8&&x<rail.max+8))continue;
  landmark={x,z,y:footprintHeights(x,z,5,5).high+.02};break;}
 if(landmark){const {x,z,y}=landmark;foundation(g,x,z,5,5,y,r.kind==='snow'?cream:brown);
  if(r.kind==='lab'){box(g,'Sector X beacon tower',x,y+6,z,5,12,5,dark);solid(g,x,z,5,5,y,y+12);box(g,'Sector X luminous crown',x,y+12.5,z,6,1,6,cyan);}
  if(r.kind==='gummy'){cylinder(g,'gummy monument base',x,y+1,z,2,6,5,green);solid(g,x,z,5,5,y,y+2);sphere(g,'giant gummy sculpture',x,y+5.2,z,6.5,green);sphere(g,'gummy crown accent',x+1.1,y+7.5,z,2.4,pink);}
  if(r.kind==='lollipop'){cylinder(g,'lollipop tower pole',x,y+5,z,10,1.1,.8,trunk);solid(g,x,z,1.1,1.1,y,y+10);const disc=cylinder(g,'giant lollipop tower',x,y+10,z,.9,8,8,pink,12);disc.rotation.x=Math.PI/2;const cap=cylinder(g,'lollipop center',x,y+10,z-.47,.12,3.6,3.6,cream,12);cap.rotation.x=Math.PI/2;}
  if(r.kind==='choco'){box(g,'chocolate wafer tower',x,y+3.5,z,5,7,5,brown);solid(g,x,z,5,5,y,y+7);box(g,'wafer icing',x,y+7.3,z,5.3,.6,5.3,cream);solid(g,x,z,5.3,5.3,y+7,y+7.6);}
  if(r.kind==='snow'){cylinder(g,'frosting lodge tower',x,y+3,z,6,5,4,purple,8);solid(g,x,z,4,4,y,y+6);cylinder(g,'frosting spire',x,y+9,z,6,5,0,cream,8);}
  if(r.kind==='jelly'){box(g,'junction clock tower',x,y+3.5,z,4,7,4,purple);solid(g,x,z,4,4,y,y+7);sphere(g,'junction clock',x,y+6.1,z-2.05,1.7,cream);box(g,'junction roof',x,y+7.2,z,4.6,.4,4.6,dark);}
  if(r.kind==='coast'){cylinder(g,'caramel lighthouse',x,y+4,z,8,4,2.8,gold,10);solid(g,x,z,3,3,y,y+8);cylinder(g,'lighthouse frosting cap',x,y+8.7,z,1.4,3.2,.3,cream,10);sphere(g,'lighthouse lamp',x,y+7.8,z,2,cyan);}
 }
 // Landmark pole, not a blocking doorway.
 const sx=r.x+9,sz=r.z+9,sy=height(sx,sz);cylinder(g,'landmark pole',sx,sy+2,sz,4,.4,.4,cream);sphere(g,'landmark candy',sx,sy+4.2,sz,1.2,cyan);}
 for(const p of pads){const g=group(p.x,p.z);p.y=height(p.x,p.z);cylinder(g,'gummy bounce surface',p.x,p.y+.035,p.z,.07,4.1,4.1,pink,16);cylinder(g,'gummy bounce center',p.x,p.y+.075,p.z,.06,2.8,2.8,cream,16);}
 {const g=group(RIVER,0),positions=[],indices=[],normals=[],uvs=[];for(let z=-250;z<=250;z+=2.5){const center=riverCenter(z),width=riverWidth(z)+3.5;positions.push(center-width,-.25,z,center+width,-.25,z);normals.push(0,1,0,0,1,0);uvs.push(0,(z+250)/500,1,(z+250)/500);const n=positions.length/3;if(n>2)indices.push(n-4,n-2,n-3,n-3,n-2,n-1);}const data=new B.VertexData();Object.assign(data,{positions,indices,normals,uvs});const m=new B.Mesh('curved river surface',scene);data.applyToMesh(m);water.backFaceCulling=false;put(g,m,0,0,0,water);const foam=mat('#bcd8cd');foam.alpha=.22;for(let z=-220;z<=220;z+=10){if(bridges.some(b=>Math.abs(b-z)<15))continue;for(const k of [-1,1]){const x=riverCenter(z)+k*(riverWidth(z)+.8);if(height(x,z)>-.25)continue;const m=box(g,'river ripple',x,-.236,z,.10,.012,2.1,foam);m.rotation.y=Math.atan2(riverCenter(z+1)-riverCenter(z-1),2);}}}
 for(const z of bridges){const center=riverCenter(z),g=group(center,z),span=Math.ceil(riverWidth(z)+12);for(let j=-span;j<=span;j+=2){const x=center+j;for(const side of [-1,1]){const zz=z+side*5;box(g,'bridge railing',x,height(x,zz)+.55,zz,2,.14,.14,brown);if((j+span)%4===0)cylinder(g,'bridge post',x,height(x,zz)+.4,zz,.8,.15,.15,brown);}}}
 // New scenery between destinations. Keep road corridors, rails, pads and existing loot clear.
 const sites=grottoSites.map(q=>({...q,r:8}));
 function clearSite(x,z,r){if(coastEdge(x,z)>207||Math.max(Math.abs(x),Math.abs(z))<40||roadDistance(x,z)<r+5||riverDistance(x,z)<r+riverWidth(z)+12)return false;
 if(Math.abs(z-rail.z)<r+6&&x>rail.min-5-r&&x<rail.max+5+r)return false;
 if(regions.some(q=>Math.hypot(x-q.x,z-q.z)<r+10)||pads.some(q=>Math.hypot(x-q.x,z-q.z)<r+8)||chests.some(q=>Math.hypot(x-q.x,z-q.z)<r+8))return false;
 if(boxes.some(b=>Math.abs(x-b.x)<r+b.w/2+2&&Math.abs(z-b.z)<r+b.d/2+2)||sites.some(q=>Math.hypot(x-q.x,z-q.z)<r+q.r+4))return false;
 const ys=[height(x,z),height(x-r,z-r),height(x-r,z+r),height(x+r,z-r),height(x+r,z+r)];return Math.max(...ys)-Math.min(...ys)<1.0;}
 function roomPart(g,n,x,z,w,d,bottom,top,m){box(g,n,x,(bottom+top)/2,z,w,top-bottom,d,m);solid(g,x,z,w,d,bottom,top);}
 function cabin(g,x,z,kind,i){const y=footprintHeights(x,z,6,5).high+.03,h=3.1+(i%3)*.3,w=6,d=5,t=.28,door=1.9,side=(w-door)/2;const m=kind==='choco'?brown:kind==='snow'?purple:kind==='coast'?gold:kind==='lab'?dark:i%2?pink:green;
 foundation(g,x,z,w,d,y,cream);
 roomPart(g,'cabin left',x-w/2+t/2,z,t,d,y,h+y,m);roomPart(g,'cabin right',x+w/2-t/2,z,t,d,y,h+y,m);roomPart(g,'cabin back',x,z+d/2-t/2,w-2*t,t,y,h+y,m);
 for(const k of [-1,1]){const xx=x+k*(door+side)/2;roomPart(g,'cabin front',xx,z-d/2+t/2,side,t,y,h+y,m);box(g,'cabin window trim',xx,y+1.65,z-d/2-.06,1.35,1.12,.12,cream);box(g,'cabin window',xx,y+1.65,z-d/2-.13,1.10,.87,.04,cyan);}
 roomPart(g,'cabin door header',x,z-d/2+t/2,door,t,y+2.3,y+h,m);roomPart(g,'cabin roof',x,z,w+.18,d+.18,y+h,y+h+.22,cream);box(g,'roof ridge decoration',x,y+h+.30,z,3,.16,.7,m);
 roomPart(g,'cabin bench',x-1.6,z+1.45,1.8,.55,y,y+.65,m);for(const k of [-1,1])box(g,'cabin doorway trim',x+k*.99,y+1.15,z-d/2-.025,.08,2.3,.1,cream);
 // A low entry step, never in the doorway's headroom.
 const sy=height(x,z-d/2-.5);if(y-sy>.27)roomPart(g,'cabin entry step',x,z-d/2-.48,2.1,.9,sy-.2,(y+sy)/2,cream);
 }
 function grotto(g,x,z,kind){const y=footprintHeights(x,z,8,7).high+.05;const rock=kind==='snow'?purple:brown;
 foundation(g,x,z,8,7,y,rock);roomPart(g,'grotto west',x-3.45,z,1.1,7,y,y+3.7,rock);roomPart(g,'grotto east',x+3.45,z,1.1,7,y,y+3.7,rock);roomPart(g,'grotto back',x,z+3,6.9,1,y,y+3.7,rock);
 roomPart(g,'grotto roof',x,z,8,7,y+3.25,y+4.1,rock);cylinder(g,'grotto candy rock',x-2,y+4.9,z+1,1.6,4.1,1.4,kind==='snow'?cream:brown,7);cylinder(g,'grotto candy rock',x+2,y+4.7,z-1,1.2,3.5,.8,rock,6);
 for(const k of [-1,1])put(g,B.MeshBuilder.CreatePolyhedron('grotto crystal',{type:1,size:.55},scene),x+k*2.55,y+.9,z+1.9,cyan);
 const sy=height(x,z-4);if(y-sy>.27)roomPart(g,'grotto step',x,z-4,3,.9,sy-.2,(y+sy)/2,rock);
 }
 function attraction(g,x,z,kind,i){const y=height(x,z),m=kind==='lab'?cyan:kind==='coast'?gold:kind==='choco'?brown:kind==='snow'?cream:i%2?pink:purple;
 cylinder(g,'roadside monument plinth',x,y+.35,z,.7,4.2,4.2,cream);solid(g,x,z,4.2,4.2,y-.3,y+.7);
 if(kind==='lab'){box(g,'roadside X obelisk',x,y+3,z,1.65,4.6,1.65,dark);solid(g,x,z,1.65,1.65,y+.7,y+5.3);put(g,B.MeshBuilder.CreatePolyhedron('roadside luminous sculpture',{type:1,size:1.5},scene),x,y+6.4,z,cyan);}
 else if(kind==='coast'){cylinder(g,'coast lookout column',x,y+2.6,z,3.8,1.2,1.2,gold);solid(g,x,z,1.2,1.2,y+.7,y+4.5);cylinder(g,'coast lookout canopy',x,y+4.8,z,.6,5,0,pink);}
 else {cylinder(g,'candy sculpture pole',x,y+2.65,z,3.9,.8,.7,trunk);solid(g,x,z,.8,.8,y+.7,y+4.6);sphere(g,'roadside candy sculpture',x,y+4.9,z,3.6,m);}
 }
 for(const q of grottoSites)grotto(group(q.x,q.z),q.x,q.z,q.kind);
 // Neighborhoods: reserve buildable plots close to existing region roads, keeping
 // the original destinations and expedition identifiers intact.
 const townPlots=[];
 for(const t of towns){const r=regions.find(q=>q.kind===t.kind),candidates=[];
  for(let dz=-55;dz<=55;dz+=3)for(let dx=-55;dx<=55;dx+=3){const x=r.x+dx,z=r.z+dz,d=Math.hypot(dx,dz);if(d<16||d>58)continue;const rd=roadDistance(x,z);if(rd<11||rd>27)continue;candidates.push({x,z,score:d+rd*.7});}
  candidates.sort((a,b)=>a.score-b.score);let made=0;const g=group(r.x,r.z);
  for(const q of candidates){if(made>=4)break;const {x,z}=q;if(!clearSite(x,z,5))continue;sites.push({x,z,r:5});townPlots.push({name:t.name,x,z});cabin(g,x,z,r.kind,made);const y=footprintHeights(x,z,6,5).high+.03,h=3.1+(made%3)*.3;
   // Decorative gabled canopy only over the rear half; the original flat roof remains usable.
   const roofMat=mat(({gummy:'#557e70',jelly:'#756b9c',lab:'#4b5778',coast:'#b48757',lollipop:'#aa7393',choco:'#875e49',snow:'#829ba9'})[r.kind]);
   for(const k of [-1,1]){const m=box(g,'town roof awning',x+k*1.56,y+h+.49,z+1.20,3.35,.16,2.6,roofMat);m.rotation.z=k*-.17;}
   const sign=box(g,'town shop fascia',x,y+2.66,z-2.68,2.8,.34,.15,roofMat);
   for(const k of [-1,1]){const xx=x+k*2.35,zz=z-3.6,gy=height(xx,zz);const planter=box(g,'town planter trim',xx,gy+.20,zz,.75,.40,.75,brown);sphere(g,'town planter bloom',xx,gy+.56,zz,.58,[green,pink,gold][made%3]);}
   made++;}
 }
 // Deterministic clusters in gaps between the original region centers.
 for(let z=-200;z<=200;z+=24)for(let x=-200;x<=200;x+=24){const j=Math.round((x+200)/24)+Math.round((z+200)/24)*17;const xx=x+Math.sin(j*2.39)*7,zz=z+Math.cos(j*1.87)*7;if(!clearSite(xx,zz,5))continue;const k=nearest(xx,zz).kind,g=group(xx,zz);sites.push({x:xx,z:zz,r:5});if(j%4===0)cabin(g,xx,zz,k,j);else if(j%4===1)attraction(g,xx,zz,k,j);else {g.detailOnly=true;tree(g,xx,zz,k,j);for(let a=0;a<3;a++){const tx=xx+Math.cos(a*2.1)*3.6,tz=zz+Math.sin(a*2.1)*3.6;tree(g,tx,tz,k,j+a);}}}
 // Add distinctive small attractions near each region, using the same clearance rules.
 for(const r of regions){if(r.kind==='city')continue;let made=0;for(let j=0;j<32&&made<4;j++){const a=j*2.39996,rad=26+j%4*6,x=r.x+Math.cos(a)*rad,z=r.z+Math.sin(a)*rad;if(!clearSite(x,z,5))continue;const g=group(x,z);sites.push({x,z,r:5});if(made%2===0)cabin(g,x,z,r.kind,made);else attraction(g,x,z,r.kind,made);made++;}}
 // Local ground cover in small patches; purely decorative and batched by material.
 const grass=mat('#659a70'),pebbles=mat('#b19b89'),coverGroups=new Map();function coverGroup(x,z){const a=Math.floor(x/55),b=Math.floor(z/55),key=a+','+b;if(!coverGroups.has(key)){const g=group((a+.5)*55,(b+.5)*55);g.detailOnly=true;coverGroups.set(key,g);}return coverGroups.get(key);}
 for(let z=-196;z<=196;z+=22)for(let x=-196;x<=196;x+=22){if(coastEdge(x,z)>204||Math.max(Math.abs(x),Math.abs(z))<38||riverDistance(x,z)<riverWidth(z)+12||roadDistance(x,z)<11||boxes.some(b=>Math.abs(b.x-x)<b.w/2+6&&Math.abs(b.z-z)<b.d/2+6))continue;const k=nearest(x,z).kind,g=coverGroup(x,z);for(let i=0;i<3;i++){const a=i*2.4+x*.13+z*.1,xx=x+Math.cos(a)*2.5,zz=z+Math.sin(a)*2.5,yy=height(xx,zz);if(k==='snow'||k==='choco'){const m=sphere(g,'terrain pebble',xx,yy+.10,zz,.44,k==='snow'?cream:pebbles);m.scaling.set(1,.55,1.3);}else{const m=cylinder(g,'candy grass tuft',xx,yy+.18,zz,.36,.18,0,grass,4);m.rotation.z=.35*Math.sin(a);m.scaling.set(1.35,1.3,.9);sphere(g,'ground sprinkle bloom',xx+.18,yy+.12,zz,.17,[pink,gold,purple][i]);}}}
 // Distant cloud banks are a single static scenery group, never physical objects.
 const clouds=group(0,0),cloudMat=mat('#f4f5f1');cloudMat.disableLighting=true;cloudMat.emissiveColor=C.FromHexString('#dce7ed');for(let i=0;i<12;i++){const a=i*2.39996,rad=340+(i%3)*90,x=Math.cos(a)*rad,z=Math.sin(a)*rad,y=75+(i%4)*19;for(let j=0;j<4;j++){const m=sphere(clouds,'sky cloud',x+(j-1.5)*16,y+Math.sin(j*2+i)*3,z+Math.cos(j*2+i)*6,26+(j%2)*8,cloudMat);m.scaling.set(1.5,.26,.78);m.receiveShadows=false;}}
 // Keep terrain and major silhouettes visible from anywhere; batch distant detail separately.
 const minor=/center|window|trim|railing|post|support|ripple|ridge decoration/;
 function batch(ms){if(!B.Mesh||!B.Mesh.MergeMeshes)return ms;const buckets=new Map();for(const m of ms){const k=m.material;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(m);m.setEnabled(true);}const out=[];for(const a of buckets.values()){const m=a.length>1?B.Mesh.MergeMeshes(a,true,true,undefined,false,false):a[0];if(m){m.isPickable=false;m.receiveShadows=true;out.push(m);}else out.push(...a);}return out;}
 for(const g of groups){g.nearMeshes=batch(g.meshes.filter(m=>g.detailOnly||minor.test(m.name)));g.farMeshes=batch(g.meshes.filter(m=>!g.detailOnly&&!minor.test(m.name)));g.meshes=g.nearMeshes.concat(g.farMeshes);for(const m of g.meshes){m.setEnabled(false);if(m.freezeWorldMatrix)m.freezeWorldMatrix();}}
 for(const t of tiles)if(t.m.freezeWorldMatrix)t.m.freezeWorldMatrix();
 const wakeMat=mat('#f1ffff');wakeMat.alpha=.5;wakeMat.disableLighting=true;const wakes=[];for(let i=0;i<2;i++){const m=B.MeshBuilder.CreateTorus('swimming wake '+i,{diameter:1,thickness:.035,tessellation:20},scene);m.material=wakeMat;m.isPickable=false;m.setEnabled(false);wakes.push(m);}let waterTime=0;
 function animate(dt,p){if(!enabled)return;waterTime+=dt;rippleTex.uOffset=(waterTime*.018)%1;rippleTex.vOffset=(waterTime*.038)%1;seaTex.uOffset=(waterTime*.009)%1;seaTex.vOffset=(waterTime*.014)%1;for(let i=0;i<wakes.length;i++){const m=wakes[i],f=(waterTime*.85+i*.5)%1;m.setEnabled(!!p.swimming);if(p.swimming){m.position.set(p.x,-.225+i*.008,p.z);m.scaling.set(.8+f*1.6,1,.65+f*1.4);}}}
 let lastX=Infinity,lastZ=Infinity;function update(p,force=false){if(!enabled)return;if(!force&&Math.hypot(p.x-lastX,p.z-lastZ)<8)return;lastX=p.x;lastZ=p.z;for(const g of groups){const on=Math.hypot(g.x-p.x,g.z-p.z)<115;if(on!==g.on){g.on=on;for(const m of g.nearMeshes)m.setEnabled(on);}}}
 function setEnabled(on){enabled=on;sea.setEnabled(on);if(!on)for(const m of wakes)m.setEnabled(false);for(const t of tiles)t.m.setEnabled(on);for(const g of groups){g.on=false;for(const m of g.nearMeshes)m.setEnabled(false);for(const m of g.farMeshes)m.setEnabled(on);}lastX=Infinity;lastZ=Infinity;if(on)city.setEnabled(true,true);}
 const cellSize=32,spatial=new Map();for(const b of boxes){const key=Math.floor(b.x/cellSize)+','+Math.floor(b.z/cellSize);if(!spatial.has(key))spatial.set(key,[]);spatial.get(key).push(b);}
 function nearby(p){const out=[];for(let iz=Math.floor((p.z-28)/cellSize);iz<=Math.floor((p.z+28)/cellSize);iz++)for(let ix=Math.floor((p.x-28)/cellSize);ix<=Math.floor((p.x+28)/cellSize);ix++)for(const b of spatial.get(ix+','+iz)||[])if(Math.abs(b.x-p.x)<28&&Math.abs(b.z-p.z)<28)out.push(b);if(Math.abs(p.x)<55&&Math.abs(p.z)<55)out.push(...city.boxes);return out;}
 return{townPlots,setEnabled,update,animate,nearby,boxes:boxes.concat(city.boxes),height,pads,chests:chests.map(q=>({...q,y:height(q.x,q.z)})),limit:LIMIT,riverX:RIVER,rail,waterAt:(x,z)=>height(x,z)<-.55&&((riverDistance(x,z)<riverWidth(z)+3.5&&Math.abs(z)<250)||coastEdge(x,z)>218)};};
})(globalThis);
