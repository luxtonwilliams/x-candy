/* Candy Island foundation: deterministic terrain, named districts, scenery and map. */
(function(root){'use strict';
 const LIMIT=490,GRID=5,regions=[
 {name:'Sugar City',x:0,z:0,color:'#85c9aa',kind:'city'},
 {name:'Gummy Grove',x:300,z:220,color:'#66bd83',kind:'gummy'},
 {name:'Chocolate Cliffs',x:-300,z:130,color:'#b48972',kind:'choco'},
 {name:'Frozen Frosting',x:0,z:350,color:'#d8eff8',kind:'snow'},
 {name:'Lollipop Woods',x:-300,z:-220,color:'#e9a7ce',kind:'lollipop'},
 {name:'Jelly Junction',x:-80,z:-235,color:'#b6a5df',kind:'jelly'},
 {name:'Caramel Coast',x:0,z:-380,color:'#e8c387',kind:'coast'},
 {name:'Sector X',x:300,z:-180,color:'#a397d9',kind:'lab'}];
 const roads=[[-300,-220,-300,130],[-300,130,0,130],[0,-380,0,350],[-300,-220,0,-220],[0,220,300,220],[300,-180,300,220],[0,-180,300,-180],[-80,-235,-80,-220],[-80,-220,0,-220]];
 const bridges=[-180,220];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
 const distance=(x,z,r)=>Math.hypot(x-r.x,z-r.z),nearest=(x,z)=>regions.reduce((a,b)=>distance(x,z,a)<=distance(x,z,b)?a:b);
 function roadDistance(x,z){return Math.min(...roads.map(([a,b,c,d])=>Math.hypot(x-clamp(x,Math.min(a,c),Math.max(a,c)),z-clamp(z,Math.min(b,d),Math.max(b,d)))));}
 function baseHeight(x,z){if(Math.max(Math.abs(x),Math.abs(z))<=35)return 0;let h=(2.8*Math.sin(x*.021)*Math.cos(z*.017)+2.6*Math.cos(z*.019)+4.5)*smooth(35,85,Math.max(Math.abs(x),Math.abs(z)));const r=nearest(x,z);if(r.kind==='snow'||r.kind==='choco')h+=9*(1-smooth(35,180,distance(x,z,r)));// Broad, continuous mountain ridges and hills, flattened at roads.
 for(const [cx,cz,a,sx,sz] of [[-365,177,43,65,78],[-242,205,27,52,63],[-85,377,48,60,54],[75,405,35,43,48],[246,305,13,74,63],[-240,-310,12,76,58]])h+=a*Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
 h*=smooth(8,35,roadDistance(x,z));const edge=Math.max(Math.abs(x),Math.abs(z));h=h*(1-smooth(435,480,edge))-1.5*smooth(455,490,edge);const river=Math.abs(x-100),bridge=Math.min(...bridges.map(a=>Math.abs(z-a)));if(river<22){const f=1-smooth(7,22,river);h=h*(1-f)+f*(-1.55*(smooth(5,12,bridge))+.32*(1-smooth(5,12,bridge)));}return h;}
 const heightCache=new Map();
 function raw(x,z){const key=(x+1000)*2001+z+1000;if(heightCache.has(key))return heightCache.get(key);let h=baseHeight(x,z);for(const p of pads){const d=Math.hypot(x-p.x,z-p.z);if(d<13){const a=smooth(7,13,d);h=h*a+baseHeight(p.x,p.z)*(1-a);}}heightCache.set(key,h);return h;}
 // The height query uses the same two triangles as the visible terrain grid.
 function height(x,z){const a=Math.floor(x/GRID)*GRID,b=Math.floor(z/GRID)*GRID,u=(x-a)/GRID,v=(z-b)/GRID;const p=raw(a,b),q=raw(a+GRID,b),r=raw(a,b+GRID),s=raw(a+GRID,b+GRID);return u+v<=1?p+(q-p)*u+(r-p)*v:s+(r-s)*(1-u)+(q-s)*(1-v);}
 const pads=[{x:280,z:204},{x:316,z:244},{x:-80,z:-250},{x:-320,z:-205}];
 const chests=regions.flatMap(r=>r.kind==='city'?[]:[{x:r.x+14,z:r.z+12},{x:r.x-14,z:r.z-12}]);
 const core={LIMIT,GRID,regions,roads,bridges,raw,height,nearest,roadDistance,pads,chests};if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}root.XCandyIslandCore=core;
 root.XCandyIsland=function(B,scene,city){const C=B.Color3,tiles=[],groups=[],boxes=[],materials={};let enabled=false;
 function mat(hex,glow=false){const key=hex+glow;if(!materials[key]){const m=new B.StandardMaterial('island '+key,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(.06,.06,.06);if(glow)m.emissiveColor=m.diffuseColor.scale(.5);materials[key]=m;}return materials[key];}
 const terrainMat=mat('#ffffff'),cream=mat('#fff1db'),trunk=mat('#e9d1c0'),pink=mat('#ec79b6'),green=mat('#55be95'),purple=mat('#a47cda'),cyan=mat('#64e3ee',true),dark=mat('#59456e'),gold=mat('#efbd65'),brown=mat('#875b49'),water=mat('#75cadd');water.alpha=.94;water.specularColor=new C(.20,.27,.30);terrainMat.backFaceCulling=false;const sea=B.MeshBuilder.CreateGround('island surrounding sea',{width:2600,height:2600},scene);sea.position.set(0,-.52,0);sea.material=mat('#68bed6');sea.isPickable=false;sea.setEnabled(false);
 function terrain(x0,z0){const positions=[],indices=[],colors=[],normals=[];const count=100/GRID+1;for(let j=0;j<count;j++)for(let i=0;i<count;i++){const x=x0+i*GRID,z=z0+j*GRID,y=raw(x,z);positions.push(x,y,z);let hex=nearest(x,z).color;if(y>23&&nearest(x,z).kind==='snow')hex=y>34?'#f5f9ff':'#b4d7ec';if(y>24&&nearest(x,z).kind==='choco')hex=y>35?'#80513d':'#9c6c50';if(roadDistance(x,z)<8)hex='#e8d0a9';if(Math.abs(x-100)<10&&Math.min(...bridges.map(a=>Math.abs(z-a)))<8)hex='#ad815b';if(Math.max(Math.abs(x),Math.abs(z))>450)hex='#e9c98d';const c=C.FromHexString(hex);const shade=.94+.045*Math.sin(x*.13)*Math.cos(z*.09)+.026*Math.sin(x*.31+z*.21);colors.push(c.r*shade,c.g*shade,c.b*shade,1);}for(let j=0;j<count-1;j++)for(let i=0;i<count-1;i++){if(Math.abs(x0+i*GRID+GRID/2)<30&&Math.abs(z0+j*GRID+GRID/2)<30)continue;const a=j*count+i,b=a+1,c=a+count,d=c+1;indices.push(a,c,b,b,c,d);}B.VertexData.ComputeNormals(positions,indices,normals);if(normals.reduce((sum,v,i)=>sum+(i%3===1?v:0),0)<0){for(let i=0;i<normals.length;i++)normals[i]*=-1;}const data=new B.VertexData();Object.assign(data,{positions,indices,normals,colors});const m=new B.Mesh('island terrain '+x0+','+z0,scene);data.applyToMesh(m);m.material=terrainMat;m.receiveShadows=true;m.isPickable=false;m.setEnabled(false);tiles.push({x:x0+50,z:z0+50,m});}
 // Leave the 60m city ground clear of overlapping surfaces by omitting central terrain triangles.
 for(let z=-500;z<500;z+=100)for(let x=-500;x<500;x+=100)terrain(x,z);
 function group(x,z){const a={x,z,meshes:[],nearMeshes:[],farMeshes:[],boxes:[],on:false};groups.push(a);return a;}
 function put(g,m,x,y,z,material){m.position.set(x,y,z);m.material=material;m.isPickable=false;m.receiveShadows=true;m.setEnabled(false);g.meshes.push(m);return m;}
 function box(g,n,x,y,z,w,h,d,m){return put(g,B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),x,y,z,m);}
 function cylinder(g,n,x,y,z,h,bot,top,m,t=8){return put(g,B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:bot,diameterTop:top,tessellation:t},scene),x,y,z,m);}
 function sphere(g,n,x,y,z,d,m){return put(g,B.MeshBuilder.CreateSphere(n,{diameter:d,segments:8},scene),x,y,z,m);}
 function solid(g,x,z,w,d,bottom,top){const b={x,z,w,d,bottom,top};g.boxes.push(b);boxes.push(b);return b;}
 function tree(g,x,z,kind,i){const y=height(x,z),h=3.5+(i%3)*.6;const m=kind==='gummy'?green:kind==='snow'?cream:kind==='choco'?brown:[pink,purple,gold][i%3];cylinder(g,'candy trunk',x,y+h/2,z,h,.68,.6,trunk);solid(g,x,z,.68,.68,y,y+h);if(kind==='lollipop'){const m1=cylinder(g,'lollipop',x,y+h,z,.5,3.1,3.1,m,12);m1.rotation.x=Math.PI/2;const m2=cylinder(g,'lollipop center',x,y+h,z-.27,.06,1.5,1.5,cream,12);m2.rotation.x=Math.PI/2;}else if(kind==='snow'){cylinder(g,'frosted tree',x,y+h,z,4,3.1,0,m,7);}else sphere(g,'gummy crown',x,y+h,z,3.1,m);}
 function hut(g,x,z,m,roof){const y=height(x,z);box(g,'candy kiosk',x,y+1.5,z,6,3,5,m);solid(g,x,z,6,5,y,y+3);box(g,'frosting roof',x,y+3.15,z,6.4,.3,5.4,roof);box(g,'candy window',x,y+1.8,z-2.53,2.4,1.25,.08,cyan);box(g,'door trim',x+1.7,y+1,z-2.55,1.1,2,.09,dark);}
 for(const r of regions){if(r.kind==='city')continue;const g=group(r.x,r.z);for(let i=0;i<(r.kind==='gummy'||r.kind==='lollipop'?46:24);i++){const a=i*2.39996,rad=24+Math.sqrt(i)*9,x=r.x+Math.cos(a)*rad,z=r.z+Math.sin(a)*rad;if(roadDistance(x,z)<12||Math.abs(x-100)<25)continue;tree(g,x,z,r.kind,i);}const y=height(r.x,r.z);
 if(r.kind==='gummy'||r.kind==='lollipop'){hut(g,r.x+23,r.z+7,r.kind==='gummy'?green:pink,cream);hut(g,r.x-24,r.z-8,purple,cream);}
 if(r.kind==='snow'||r.kind==='choco'){for(let i=0;i<3;i++){const x=r.x+25+i*12,z=r.z+22,gy=height(x,z),h=10+i*3;const m=r.kind==='snow'?purple:brown;cylinder(g,'mountain candy',x,gy+h*.34,z,h*.68,14,4.48,m,6);cylinder(g,'mountain frosting',x,gy+h*.84,z,h*.32,4.48,0,cream,6);solid(g,x,z,7,7,gy,gy+h*.68);}hut(g,r.x-20,r.z-10,r.kind==='snow'?cyan:brown,cream);}
 if(r.kind==='jelly'){hut(g,r.x+20,r.z+12,purple,cream);for(let i=0;i<12;i++){const x=r.x-20+i*3,z=r.z+23;box(g,'licorice rail',x,height(x,z)+.35,z,3,.16,.32,dark);if(i%2===0)cylinder(g,'rail support',x,height(x,z)+.16,z,.32,.22,.22,purple);} }
 if(r.kind==='coast'){hut(g,r.x+22,r.z+12,gold,cream);for(let i=0;i<4;i++){const x=r.x-30+i*8,z=r.z-20,gy=height(x,z);cylinder(g,'candy parasol pole',x,gy+1.2,z,2.4,.12,.12,trunk);cylinder(g,'candy parasol',x,gy+2.5,z,.5,3,.15,i%2?pink:cyan);}}
 if(r.kind==='lab'){hut(g,r.x+23,r.z+12,dark,cyan);hut(g,r.x-22,r.z+8,purple,dark);const x=r.x+20,z=r.z-20,gy=height(x,z);cylinder(g,'Sector X plinth',x,gy+.5,z,1,5,4,dark);solid(g,x,z,4,4,gy,gy+1);put(g,B.MeshBuilder.CreatePolyhedron('Sector X crystal',{type:1,size:3},scene),x,gy+4,z,cyan);}
 // A distinct, visible skyline feature in every region. Keep the roads, rail, pads and loot sites clear.
 const footprint=5;let landmark=null;
 for(let j=0;j<12;j++){const a=.6+j*2.39996,x=r.x+Math.cos(a)*35,z=r.z+Math.sin(a)*35;
  if(roadDistance(x,z)<12||Math.abs(x-100)<20||Math.abs(x)>440||Math.abs(z)>440||pads.some(p=>Math.hypot(x-p.x,z-p.z)<12)||chests.some(p=>Math.hypot(x-p.x,z-p.z)<12)||boxes.some(b=>Math.abs(x-b.x)<b.w/2+footprint&&Math.abs(z-b.z)<b.d/2+footprint)||(r.kind==='jelly'&&Math.abs(z+212)<8&&x>-108&&x<-56))continue;
  landmark={x,z,y:height(x,z)};break;}
 if(landmark){const {x,z,y}=landmark;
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
 {const g=group(100,0);box(g,'candy river',100,-.28,0,15,.06,950,water);for(let z=-450;z<=450;z+=24){if(bridges.some(b=>Math.abs(b-z)<12))continue;box(g,'river ripple',100+Math.sin(z)*3,-.235,z,2.1,.012,.16,cyan);}}
 for(const z of bridges){const g=group(100,z);for(let x=86;x<=114;x+=2){for(const side of [-1,1]){const zz=z+side*5;box(g,'bridge railing',x,height(x,zz)+.55,zz,2,.14,.14,brown);if(x%4===2)cylinder(g,'bridge post',x,height(x,zz)+.4,zz,.8,.15,.15,brown);}}}
 // New scenery between destinations. Keep road corridors, rails, pads and existing loot clear.
 const sites=[];
 function clearSite(x,z,r){if(Math.max(Math.abs(x),Math.abs(z))>443||Math.max(Math.abs(x),Math.abs(z))<48||roadDistance(x,z)<r+10||Math.abs(x-100)<r+23)return false;
 if(Math.abs(z+212)<r+7&&x>-115-r&&x<-50+r)return false;
 if(regions.some(q=>Math.hypot(x-q.x,z-q.z)<r+18)||pads.some(q=>Math.hypot(x-q.x,z-q.z)<r+8)||chests.some(q=>Math.hypot(x-q.x,z-q.z)<r+8))return false;
 if(boxes.some(b=>Math.abs(x-b.x)<r+b.w/2+2&&Math.abs(z-b.z)<r+b.d/2+2)||sites.some(q=>Math.hypot(x-q.x,z-q.z)<r+q.r+4))return false;
 const ys=[height(x,z),height(x-r,z-r),height(x-r,z+r),height(x+r,z-r),height(x+r,z+r)];return Math.max(...ys)-Math.min(...ys)<1.2;}
 function cabin(g,x,z,kind,i){const y=height(x,z),h=3.1+(i%3)*.45,w=5.8,d=4.8;const m=kind==='choco'?brown:kind==='snow'?purple:kind==='coast'?gold:kind==='lab'?dark:i%2?pink:green;
 // The cabin is a solid scenic exterior, not a misleading open entrance.
 box(g,'regional cabin foundation',x,y-.45,z,w,.9,d,cream);solid(g,x,z,w,d,y-1,y+h+.22);
 box(g,'regional cabin',x,y+h/2,z,w,h,d,m);box(g,'regional roof',x,y+h+.11,z,w+.18,.22,d+.18,cream);box(g,'roof ridge decoration',x,y+h+.30,z,3,.16,.7,kind==='lab'?cyan:m);
 for(const k of [-1,1]){box(g,'cabin window trim',x+k*1.75,y+1.65,z-d/2-.06,1.35,1.12,.12,cream);box(g,'cabin window',x+k*1.75,y+1.65,z-d/2-.13,1.10,.87,.04,cyan);}
 box(g,'closed decorative door',x,y+1.05,z-d/2-.065,1.1,2.1,.12,dark);box(g,'door trim',x,y+2.14,z-d/2-.13,1.2,.12,.13,cream);
 }
 function attraction(g,x,z,kind,i){const y=height(x,z),m=kind==='lab'?cyan:kind==='coast'?gold:kind==='choco'?brown:kind==='snow'?cream:i%2?pink:purple;
 cylinder(g,'roadside monument plinth',x,y+.35,z,.7,4.2,4.2,cream);solid(g,x,z,4.2,4.2,y-.3,y+.7);
 if(kind==='lab'){box(g,'roadside X obelisk',x,y+3,z,1.65,4.6,1.65,dark);solid(g,x,z,1.65,1.65,y+.7,y+5.3);put(g,B.MeshBuilder.CreatePolyhedron('roadside luminous sculpture',{type:1,size:1.5},scene),x,y+6.4,z,cyan);}
 else if(kind==='coast'){cylinder(g,'coast lookout column',x,y+2.6,z,3.8,1.2,1.2,gold);solid(g,x,z,1.2,1.2,y+.7,y+4.5);cylinder(g,'coast lookout canopy',x,y+4.8,z,.6,5,0,pink);}
 else {cylinder(g,'candy sculpture pole',x,y+2.65,z,3.9,.8,.7,trunk);solid(g,x,z,.8,.8,y+.7,y+4.6);sphere(g,'roadside candy sculpture',x,y+4.9,z,3.6,m);}
 }
 // Deterministic clusters in gaps between the original region centers.
 for(let z=-400;z<=400;z+=70)for(let x=-400;x<=400;x+=70){const j=Math.round((x+400)/70)+Math.round((z+400)/70)*13;const xx=x+Math.sin(j*2.39)*12,zz=z+Math.cos(j*1.87)*12;if(!clearSite(xx,zz,5))continue;const k=nearest(xx,zz).kind,g=group(xx,zz);sites.push({x:xx,z:zz,r:5});if(j%5===0)cabin(g,xx,zz,k,j);else if(j%5===1)attraction(g,xx,zz,k,j);else {g.detailOnly=true;tree(g,xx,zz,k,j);for(let a=0;a<3;a++){const tx=xx+Math.cos(a*2.1)*3.6,tz=zz+Math.sin(a*2.1)*3.6;tree(g,tx,tz,k,j+a);}}}
 // Add distinctive small attractions near each region, using the same clearance rules.
 for(const r of regions){if(r.kind==='city')continue;let made=0;for(let j=0;j<32&&made<4;j++){const a=j*2.39996,rad=43+j%4*9,x=r.x+Math.cos(a)*rad,z=r.z+Math.sin(a)*rad;if(!clearSite(x,z,5))continue;const g=group(x,z);sites.push({x,z,r:5});if(made%2===0)cabin(g,x,z,r.kind,made);else attraction(g,x,z,r.kind,made);made++;}}
 // Keep terrain and major silhouettes visible from anywhere; batch distant detail separately.
 const minor=/center|window|trim|railing|post|support|ripple|ridge decoration/;
 function batch(ms){if(!B.Mesh||!B.Mesh.MergeMeshes)return ms;const buckets=new Map();for(const m of ms){const k=m.material;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(m);m.setEnabled(true);}const out=[];for(const a of buckets.values()){const m=a.length>1?B.Mesh.MergeMeshes(a,true,true,undefined,false,false):a[0];if(m){m.isPickable=false;m.receiveShadows=true;out.push(m);}else out.push(...a);}return out;}
 for(const g of groups){g.nearMeshes=batch(g.meshes.filter(m=>g.detailOnly||minor.test(m.name)));g.farMeshes=batch(g.meshes.filter(m=>!g.detailOnly&&!minor.test(m.name)));g.meshes=g.nearMeshes.concat(g.farMeshes);for(const m of g.meshes){m.setEnabled(false);if(m.freezeWorldMatrix)m.freezeWorldMatrix();}}
 for(const t of tiles)if(t.m.freezeWorldMatrix)t.m.freezeWorldMatrix();
 let lastX=Infinity,lastZ=Infinity;function update(p,force=false){if(!enabled)return;if(!force&&Math.hypot(p.x-lastX,p.z-lastZ)<8)return;lastX=p.x;lastZ=p.z;for(const g of groups){const on=Math.hypot(g.x-p.x,g.z-p.z)<200;if(on!==g.on){g.on=on;for(const m of g.nearMeshes)m.setEnabled(on);}}}
 function setEnabled(on){enabled=on;sea.setEnabled(on);for(const t of tiles)t.m.setEnabled(on);for(const g of groups){g.on=false;for(const m of g.nearMeshes)m.setEnabled(false);for(const m of g.farMeshes)m.setEnabled(on);}lastX=Infinity;lastZ=Infinity;if(on)city.setEnabled(true,true);}
 function nearby(p){return boxes.filter(b=>Math.abs(b.x-p.x)<28&&Math.abs(b.z-p.z)<28).concat(Math.abs(p.x)<55&&Math.abs(p.z)<55?city.boxes:[]);}
 return{setEnabled,update,nearby,boxes:boxes.concat(city.boxes),height,pads,chests:chests.map(q=>({...q,y:height(q.x,q.z)})),limit:LIMIT};};
})(globalThis);
