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
 function baseHeight(x,z){if(Math.max(Math.abs(x),Math.abs(z))<=35)return 0;let h=(2.8*Math.sin(x*.021)*Math.cos(z*.017)+2.6*Math.cos(z*.019)+4.5)*smooth(35,85,Math.max(Math.abs(x),Math.abs(z)));const r=nearest(x,z);if(r.kind==='snow'||r.kind==='choco')h+=9*(1-smooth(35,180,distance(x,z,r)));h*=smooth(8,30,roadDistance(x,z));const edge=Math.max(Math.abs(x),Math.abs(z));h=h*(1-smooth(435,480,edge))-1.5*smooth(455,490,edge);const river=Math.abs(x-100),bridge=Math.min(...bridges.map(a=>Math.abs(z-a)));if(river<22){const f=1-smooth(7,22,river);h=h*(1-f)+f*(-1.55*(smooth(5,12,bridge))+.32*(1-smooth(5,12,bridge)));}return h;}
 const heightCache=new Map();
 function raw(x,z){const key=(x+1000)*2001+z+1000;if(heightCache.has(key))return heightCache.get(key);let h=baseHeight(x,z);for(const p of pads){const d=Math.hypot(x-p.x,z-p.z);if(d<13){const a=smooth(7,13,d);h=h*a+baseHeight(p.x,p.z)*(1-a);}}heightCache.set(key,h);return h;}
 // The height query uses the same two triangles as the visible terrain grid.
 function height(x,z){const a=Math.floor(x/GRID)*GRID,b=Math.floor(z/GRID)*GRID,u=(x-a)/GRID,v=(z-b)/GRID;const p=raw(a,b),q=raw(a+GRID,b),r=raw(a,b+GRID),s=raw(a+GRID,b+GRID);return u+v<=1?p+(q-p)*u+(r-p)*v:s+(r-s)*(1-u)+(q-s)*(1-v);}
 const pads=[{x:280,z:204},{x:316,z:244},{x:-80,z:-250},{x:-320,z:-205}];
 const chests=regions.flatMap(r=>r.kind==='city'?[]:[{x:r.x+14,z:r.z+12},{x:r.x-14,z:r.z-12}]);
 const core={LIMIT,GRID,regions,roads,bridges,raw,height,nearest,roadDistance,pads,chests};if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}root.XCandyIslandCore=core;
 root.XCandyIsland=function(B,scene,city){const C=B.Color3,tiles=[],groups=[],boxes=[],materials={};let enabled=false;
 function mat(hex,glow=false){const key=hex+glow;if(!materials[key]){const m=new B.StandardMaterial('island '+key,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(.06,.06,.06);if(glow)m.emissiveColor=m.diffuseColor.scale(.5);materials[key]=m;}return materials[key];}
 const terrainMat=mat('#ffffff'),cream=mat('#fff1db'),trunk=mat('#e9d1c0'),pink=mat('#ec79b6'),green=mat('#55be95'),purple=mat('#a47cda'),cyan=mat('#64e3ee',true),dark=mat('#59456e'),gold=mat('#efbd65'),brown=mat('#875b49'),water=mat('#75cadd');water.alpha=.86;terrainMat.backFaceCulling=false;const sea=B.MeshBuilder.CreateGround('island surrounding sea',{width:1300,height:1300},scene);sea.position.set(0,-.52,0);sea.material=mat('#68bed6');sea.isPickable=false;sea.setEnabled(false);
 function terrain(x0,z0){const positions=[],indices=[],colors=[],normals=[];const count=100/GRID+1;for(let j=0;j<count;j++)for(let i=0;i<count;i++){const x=x0+i*GRID,z=z0+j*GRID,y=raw(x,z);positions.push(x,y,z);let hex=nearest(x,z).color;if(roadDistance(x,z)<8)hex='#e8d0a9';if(Math.abs(x-100)<10&&Math.min(...bridges.map(a=>Math.abs(z-a)))<8)hex='#ad815b';if(Math.max(Math.abs(x),Math.abs(z))>450)hex='#e9c98d';const c=C.FromHexString(hex);const shade=.96+.035*Math.sin(x*.13)*Math.cos(z*.09);colors.push(c.r*shade,c.g*shade,c.b*shade,1);}for(let j=0;j<count-1;j++)for(let i=0;i<count-1;i++){if(Math.abs(x0+i*GRID+GRID/2)<30&&Math.abs(z0+j*GRID+GRID/2)<30)continue;const a=j*count+i,b=a+1,c=a+count,d=c+1;indices.push(a,c,b,b,c,d);}B.VertexData.ComputeNormals(positions,indices,normals);if(normals.reduce((sum,v,i)=>sum+(i%3===1?v:0),0)<0){for(let i=0;i<normals.length;i++)normals[i]*=-1;}const data=new B.VertexData();Object.assign(data,{positions,indices,normals,colors});const m=new B.Mesh('island terrain '+x0+','+z0,scene);data.applyToMesh(m);m.material=terrainMat;m.receiveShadows=true;m.isPickable=false;m.setEnabled(false);tiles.push({x:x0+50,z:z0+50,m});}
 // Leave the 60m city ground clear of overlapping surfaces by omitting central terrain triangles.
 for(let z=-500;z<500;z+=100)for(let x=-500;x<500;x+=100)terrain(x,z);
 function group(x,z){const a={x,z,meshes:[],boxes:[],on:false};groups.push(a);return a;}
 function put(g,m,x,y,z,material){m.position.set(x,y,z);m.material=material;m.isPickable=false;m.receiveShadows=true;m.setEnabled(false);g.meshes.push(m);return m;}
 function box(g,n,x,y,z,w,h,d,m){return put(g,B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),x,y,z,m);}
 function cylinder(g,n,x,y,z,h,bot,top,m,t=8){return put(g,B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:bot,diameterTop:top,tessellation:t},scene),x,y,z,m);}
 function sphere(g,n,x,y,z,d,m){return put(g,B.MeshBuilder.CreateSphere(n,{diameter:d,segments:8},scene),x,y,z,m);}
 function solid(g,x,z,w,d,bottom,top){const b={x,z,w,d,bottom,top};g.boxes.push(b);boxes.push(b);return b;}
 function tree(g,x,z,kind,i){const y=height(x,z),h=3.5+(i%3)*.6;const m=kind==='gummy'?green:kind==='snow'?cream:kind==='choco'?brown:[pink,purple,gold][i%3];cylinder(g,'candy trunk',x,y+h/2,z,h,.68,.6,trunk);solid(g,x,z,.68,.68,y,y+h);if(kind==='lollipop'){const m1=cylinder(g,'lollipop',x,y+h,z,.5,3.1,3.1,m,12);m1.rotation.x=Math.PI/2;const m2=cylinder(g,'lollipop center',x,y+h,z-.27,.06,1.5,1.5,cream,12);m2.rotation.x=Math.PI/2;}else if(kind==='snow'){cylinder(g,'frosted tree',x,y+h,z,4,3.1,0,m,7);}else sphere(g,'gummy crown',x,y+h,z,3.1,m);}
 function hut(g,x,z,m,roof){const y=height(x,z);box(g,'candy kiosk',x,y+1.5,z,6,3,5,m);solid(g,x,z,6,5,y,y+3);box(g,'frosting roof',x,y+3.15,z,6.4,.3,5.4,roof);box(g,'candy window',x,y+1.8,z-2.53,2.4,1.25,.08,cyan);box(g,'door trim',x+1.7,y+1,z-2.55,1.1,2,.09,dark);}
 for(const r of regions){if(r.kind==='city')continue;const g=group(r.x,r.z);for(let i=0;i<20;i++){const a=i*2.39996,rad=24+Math.sqrt(i)*11,x=r.x+Math.cos(a)*rad,z=r.z+Math.sin(a)*rad;if(roadDistance(x,z)<12||Math.abs(x-100)<25)continue;tree(g,x,z,r.kind,i);}const y=height(r.x,r.z);
 if(r.kind==='gummy'||r.kind==='lollipop'){hut(g,r.x+23,r.z+7,r.kind==='gummy'?green:pink,cream);hut(g,r.x-24,r.z-8,purple,cream);}
 if(r.kind==='snow'||r.kind==='choco'){for(let i=0;i<3;i++){const x=r.x+25+i*12,z=r.z+22,gy=height(x,z),h=10+i*3;const m=r.kind==='snow'?purple:brown;cylinder(g,'mountain candy',x,gy+h*.34,z,h*.68,14,4.48,m,6);cylinder(g,'mountain frosting',x,gy+h*.84,z,h*.32,4.48,0,cream,6);solid(g,x,z,7,7,gy,gy+h*.68);}hut(g,r.x-20,r.z-10,r.kind==='snow'?cyan:brown,cream);}
 if(r.kind==='jelly'){hut(g,r.x+20,r.z+12,purple,cream);for(let i=0;i<12;i++){const x=r.x-20+i*3,z=r.z+23;box(g,'licorice display rail',x,height(x,z)+.3,z,3,.2,.24,dark);} }
 if(r.kind==='coast'){hut(g,r.x+22,r.z+12,gold,cream);for(let i=0;i<4;i++){const x=r.x-30+i*8,z=r.z-20,gy=height(x,z);cylinder(g,'candy parasol pole',x,gy+1.2,z,2.4,.12,.12,trunk);cylinder(g,'candy parasol',x,gy+2.5,z,.5,3,.15,i%2?pink:cyan);}}
 if(r.kind==='lab'){hut(g,r.x+23,r.z+12,dark,cyan);hut(g,r.x-22,r.z+8,purple,dark);const x=r.x+20,z=r.z-20,gy=height(x,z);cylinder(g,'Sector X plinth',x,gy+.5,z,1,5,4,dark);solid(g,x,z,4,4,gy,gy+1);put(g,B.MeshBuilder.CreatePolyhedron('Sector X crystal',{type:1,size:3},scene),x,gy+4,z,cyan);}
 // Landmark arch, not a blocking doorway.
 const sx=r.x+9,sz=r.z+9,sy=height(sx,sz);cylinder(g,'landmark pole',sx,sy+2,sz,4,.4,.4,cream);sphere(g,'landmark candy',sx,sy+4.2,sz,1.2,cyan);}
 for(const p of pads){const g=group(p.x,p.z);p.y=height(p.x,p.z);cylinder(g,'gummy bounce surface',p.x,p.y+.035,p.z,.07,4.1,4.1,pink,16);cylinder(g,'gummy bounce center',p.x,p.y+.075,p.z,.06,2.8,2.8,cream,16);}
 for(let z=-475;z<475;z+=25){const g=group(100,z+12.5);box(g,'candy river',100,-.28,z+12.5,15,.06,25,water);}
 for(const z of bridges){const g=group(100,z);for(let x=86;x<=114;x+=2){for(const side of [-1,1]){const zz=z+side*5;box(g,'bridge railing',x,height(x,zz)+.55,zz,2,.14,.14,brown);if(x%4===2)cylinder(g,'bridge post',x,height(x,zz)+.4,zz,.8,.15,.15,brown);}}}
 // Merge by material inside each scenery group, then cull each whole group by distance.
 for(const g of groups){if(B.Mesh&&B.Mesh.MergeMeshes){const buckets=new Map();for(const m of g.meshes){const k=m.material;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(m);m.setEnabled(true);}const out=[];for(const ms of buckets.values()){const m=ms.length>1?B.Mesh.MergeMeshes(ms,true,true,undefined,false,false):ms[0];if(m){m.isPickable=false;m.receiveShadows=true;out.push(m);}else out.push(...ms);}g.meshes=out;}for(const m of g.meshes)m.setEnabled(false);}
 let lastX=Infinity,lastZ=Infinity;function update(p,force=false){if(!enabled)return;if(!force&&Math.hypot(p.x-lastX,p.z-lastZ)<8)return;lastX=p.x;lastZ=p.z;for(const t of tiles)t.m.setEnabled(Math.abs(t.x-p.x)<235&&Math.abs(t.z-p.z)<235);for(const g of groups){const on=Math.hypot(g.x-p.x,g.z-p.z)<200;if(on!==g.on){g.on=on;for(const m of g.meshes)m.setEnabled(on);}}city.setEnabled(Math.hypot(p.x,p.z)<185);}
 function setEnabled(on){enabled=on;sea.setEnabled(on);if(!on){for(const t of tiles)t.m.setEnabled(false);for(const g of groups){g.on=false;for(const m of g.meshes)m.setEnabled(false);}}else{lastX=Infinity;lastZ=Infinity;}}
 function nearby(p){return boxes.filter(b=>Math.abs(b.x-p.x)<28&&Math.abs(b.z-p.z)<28).concat(Math.abs(p.x)<55&&Math.abs(p.z)<55?city.boxes:[]);}
 return{setEnabled,update,nearby,boxes:boxes.concat(city.boxes),height,pads,chests:chests.map(q=>({...q,y:height(q.x,q.z)})),limit:LIMIT};};
})(globalThis);
