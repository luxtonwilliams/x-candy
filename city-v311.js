/* X Candy V0.6.1 — Sugar City makeover. Solid geometry is defined separately from decorations. */
(function(root){'use strict';
const armoryCore=typeof module!=='undefined'&&module.exports?require('./armory-v281.js'):root.XCandyArmory;
const labCore=typeof module!=='undefined'&&module.exports?require('./lab-v301.js'):root.XCandyLab;
const streetlightCore=typeof module!=='undefined'&&module.exports?require('./streetlights-v301.js'):root.XCandyStreetlights;
const arch=typeof module!=='undefined'&&module.exports?require('./architecture-v311.js'):root.XCandyArchitecture;
const walkBounds={minX:-29,maxX:39,minZ:-47,maxZ:27};
const streets=[{x:0,z:-9,w:9,d:78},{x:-17.25,z:5,w:25.5,d:7},{x:17.25,z:5,w:25.5,d:7}];
const shops=[
 {x:-19,z:-5,w:9,d:8,name:'GUMMY MART',color:'#73ac96',accent:'#287b6b',roof:'#a5efd0',height:3.30,kind:'gummy'},
 {x:19,z:-5,w:9,d:8,name:'FIZZ CAFE',color:'#72a9ba',accent:'#286d9c',roof:'#d9f6ff',height:3.10,kind:'fizz'},
 {x:-19,z:17,w:9,d:8,name:'CHOCO BAKERY',color:'#b78262',accent:'#694239',roof:'#fff1de',height:3.55,kind:'choco'},
 {...labCore.layout}];
const boxes=[],sol=(x,z,w,d,bottom,top)=>{const b={x,z,w,d,bottom,top};boxes.push(b);return b;};
const plans=shops.filter(s=>s.kind!=='lab').map(s=>{const {x,z,w,d}=s,t=.35,h=s.height,door=2.5,front=(w-door)/2;
 const parts=[];
 function panel(axis,fixed,a,b,mid,win,lo,hi){const l=mid-win/2,r=mid+win/2;
  function segment(p,q,bottom,top,glazed=false){if(q-p<.025||top-bottom<.025)return;const thick=glazed?.075:t;const b=axis==='x'?sol((p+q)/2,fixed,q-p,thick,bottom,top):sol(fixed,(p+q)/2,thick,q-p,bottom,top);b.glazed=glazed;parts.push(b);}
  segment(a,l,0,h);segment(r,b,0,h);segment(l,r,0,lo);segment(l,r,hi,h);segment(l,r,lo,hi,true);
 }
 for(const k of [-1,1])for(const q of [-1,1]){const a=q<0?z-d/2:z,b=q<0?z:z+d/2;panel('z',x+k*(w/2-t/2),a,b,z+q*1.7,1.17,1.37,2.13);}
 parts.push(sol(x,z+d/2-t/2,w-2*t,t,0,h));
 panel('x',z-d/2+t/2,x-w/2,x-door/2,x-2.9,1.77,.83,2.01);
 panel('x',z-d/2+t/2,x+door/2,x+w/2,x+2.9,1.77,.83,2.01);
 parts.push(sol(x,z-d/2+t/2,door,t,2.45,h));const roofPart=sol(x,z,w,d,h,h+.25);roofPart.roof=true;parts.push(roofPart);
 const stairX=x<0?x+w/2+1.05:x-w/2-1.05;
 const riseCount=Math.ceil((h+.25)/.30),tread=7.65/riseCount;const steps=Array.from({length:riseCount},(_,i)=>{const b=sol(stairX,z+d/2-.35-(i+.5)*tread,1.72,tread+.007,0,(h+.25)*(i+1)/riseCount);b.step=true;return b;});roofPart.step=true;
 // Back-wall cabinets and tables are solid; the central aisle and doorway remain clear.
 const counters=[-1,1].map(k=>sol(x+k*2.65,z+d/2-.70,2.2,.72,0,.88));
 return {...s,parts,steps,counters};});
const fountain=sol(0,24,5.2,4,0,.65);
const trees=[[-7.4,-30.0],[-7.4,-40],[-8,24],[8,24]].map(([x,z])=>sol(x,z,.62,.62,0,2.5));
const lampPlacements=streetlightCore.placements;const lamps=lampPlacements.flatMap(p=>streetlightCore.collisions(p));boxes.push(...lamps,...labCore.boxes);
const benches=[[-6.9,23],[6.9,23]].map(([x,z])=>sol(x,z,2.1,.64,0,.82));
const cafeTables=[sol(23,-11.3,1.25,1.25,0,.85),sol(25.5,-11.3,1.25,1.25,0,.85)];
const armory=armoryCore.layout;boxes.push(...armory.boxes);streets.push(armory.street);
const cityChests=[];function addChest(x,z,name,y=0){const q={x,z,y,inside:true,level:1,name,zone:'city'};if(arch.chestClear(q,boxes,60)&&cityChests.every(c=>Math.hypot(x-c.x,z-c.z)>2.1)){cityChests.push(q);return true;}return false;}
for(const s of plans)for(const k of [-1,1])addChest(s.x+k*2.5,s.z+1.25,s.name);
for(const [site,inside,name] of [[labCore.layout,labCore.inside,'X CANDY LAB'],[armory,armoryCore.inside,'X Candy Armory']]){let made=0;const candidates=[];for(let dz=-7;dz<=7;dz+=.5)for(let dx=-7;dx<=7;dx+=.5){const x=site.x+dx,z=site.z+dz;if(inside(x,z))candidates.push({x,z,rank:Math.abs(dx)+Math.abs(dz)});}candidates.sort((a,b)=>b.rank-a.rank);for(const q of candidates){if(made>=2)break;if(addChest(q.x,q.z,name))made++;}}
const layout={streets,shops,plans,boxes,chests:cityChests,fountain,trees,lamps,benches,cafeTables,armory,lab:labCore.layout,lampPlacements,walkBounds,mapBounds:{span:84,centerX:5,centerZ:-10}};
if(typeof module!=='undefined'&&module.exports){module.exports=layout;return;}
root.XCandyCity=function(B,scene){const C=B.Color3,all=[],casters=[],backdrop=[];const mats={},facade=root.XCandyBuildingArt.create(B,scene);
 function mat(hex,glow=false){const key=hex+glow;if(mats[key])return mats[key];const m=new B.StandardMaterial('city '+key,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(.08,.08,.08);if(glow)m.emissiveColor=m.diffuseColor.scale(.55);return mats[key]=m;}
 const cream=mat('#fff1dc'),icing=mat('#fffaff'),dark=mat('#51406c'),glass=mat('#75c9dc'),pink=mat('#ee85b5'),gold=mat('#f9ce75'),cyan=mat('#65e5ef',true),mint=mat('#89b95d'),white=mat('#ffffff');
 glass.alpha=.73;
 function put(m,x,y,z,material,cast=false){m.position.set(x,y,z);m.material=material;m.isPickable=false;m.receiveShadows=true;all.push(m);if(cast)casters.push(m);return m;}
 function box(name,x,y,z,w,h,d,m,cast=false){return put(B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),x,y,z,m,cast);}
 function sphere(name,x,y,z,diameter,m,cast=false){return put(B.MeshBuilder.CreateSphere(name,{diameter,segments:8},scene),x,y,z,m,cast);}
 function cyl(name,x,y,z,h,bot,top,m,cast=false,tess=12){return put(B.MeshBuilder.CreateCylinder(name,{height:h,diameterBottom:bot,diameterTop:top,tessellation:tess},scene),x,y,z,m,cast);}
 function volume(name,b,m){return box(name,b.x,(b.bottom+b.top)/2,b.z,b.w,b.top-b.bottom,b.d,m,true);}
 function ground(name,x,z,w,d,m,y=.013){return box(name,x,y,z,w,.024,d,m);}
 function texture(name,base,paint,tiles=1){const t=new B.DynamicTexture(name,{width:256,height:256},scene,true);const c=t.getContext();c.fillStyle=base;c.fillRect(0,0,256,256);paint(c);t.update();t.uScale=tiles;t.vScale=tiles;const m=new B.StandardMaterial(name,scene);m.diffuseTexture=t;m.specularColor=new C(.04,.04,.04);return m;}
 // Match the island's muted natural palette and layered surface grain.
 const turf=texture('city natural turf','#83c3a3',c=>{const im=c.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x*Math.PI/128,v=y*Math.PI/128,n=Math.sin(u*3+Math.cos(v*2))*Math.cos(v*4)+.5*Math.sin(u*8-v*6)+.22*Math.sin(u*19+v*27)*Math.cos(u*31-v*17),k=(233+n*13)/255,i=(y*256+x)*4;im.data[i]=131*k;im.data[i+1]=195*k;im.data[i+2]=163*k;im.data[i+3]=255;}c.putImageData(im,0,0);},6);
 const road=texture('city sandstone avenue','#c8b59a',c=>{for(let i=0;i<900;i++){c.fillStyle=i%2?'#bca88f':'#d6c4aa';c.globalAlpha=.48;c.fillRect((i*43)%256,(i*73)%256,2+i%3,1+i%2);}c.globalAlpha=1;},5);
 const paving=texture('biscuit paving','#e5d9c7',c=>{c.strokeStyle='#c2b39e';c.lineWidth=1.5;for(let y=0;y<256;y+=48){c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke();for(let x=(Math.floor(y/48)%2)*24;x<256;x+=48){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+48);c.stroke();}}},3);
 const brick=texture('chocolate brick','#a67c65',c=>{c.strokeStyle='#86604d';c.lineWidth=2;for(let y=0;y<256;y+=43){c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke();for(let x=(Math.floor(y/43)%2)*42;x<256;x+=84){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+43);c.stroke();}}});
 put(B.MeshBuilder.CreateGround('city ground',{width:70,height:78},scene),5,0,-9,turf);
 for(const s of streets)ground('wafer avenue',s.x,s.z,s.w,s.d,road);
 for(let z=-44;z<=27;z+=4){if(Math.abs(z-5)<5)continue;ground('avenue stripe',0,z,.15,1.8,cream,.039);}
 for(let x=-27;x<=27;x+=4){if(Math.abs(x)<6)continue;ground('cross street stripe',x,5,1.8,.15,cream,.039);}
 for(const x of [-5.6,5.6]){for(const [z,d] of [[-23.75,46.5],[19.25,19.5]])ground('sidewalk',x,z,2,d,paving,.031);}
 for(const x of [-18.3,18.3])for(const z of [.6,9.4])ground('cross sidewalk',x,z,23.4,1.5,paving,.031);
 for(const z of [1.9,8.1])for(let x=-3.6;x<=3.6;x+=1.2)ground('crosswalk',x,z,.65,1.5,cream,.040);
 ground('plaza pavers',0,23.2,12.5,10,paving,.034);
 for(const s of plans){const color=mat(s.color),accent=mat(s.accent),roof=mat(s.roof),{x,z,w,d,height:h,kind}=s,front=z-d/2;
  ground('shop floor',x,z,w-.7,d-.7,paving,.015);
  const palette={wall:s.color,roof:s.roof,glass:'#91bfd0',cream:'#f3e9d5',wood:'#b79274',floor:'#dbc1a2'};
  s.parts.forEach(b=>{if(kind==='choco'&&!b.roof&&!b.glazed){volume('shop '+s.name,b,brick);return;}const m=facade.mesh({...b,name:'shop '+s.name,material:b.roof?'roof':b.glazed?'glass':'wall'},palette);all.push(m);if(!b.glazed)casters.push(m);});
  for(const xx of [x-2.2,x+2.2]){box('warm ceiling mount',xx,h-.10,z,.72,.12,.72,accent);box('warm ceiling diffuser',xx,h-.18,z,.58,.07,.58,mat('#ffe7b4',true));}

  s.steps.forEach((b,i)=>{volume('roof step '+i,{...b,top:b.top-.05},accent);box('step frosting',b.x,b.top-.025,b.z,b.w,.05,b.d,roof);});
  // Trim stays below the walkable roof; doorway remains completely open.
  box('roof fascia front',x,h-.035,front-.045,w+.06,.15,.10,accent,true);
  box('layered roof crown',x,h+.12,front-.047,w+.22,.14,.16,roof,true);box('layered rear crown',x,h+.12,z+d/2+.047,w+.22,.14,.16,roof,true);
  for(const k of [-1,1]){box('stone pilaster base',x+k*(w/2-.18),.18,front-.075,.40,.36,.18,mat('#c5af98'));box('shop cornice cap',x+k*(w/2-.18),h-.31,front-.085,.42,.17,.22,roof);box('window headstone',x+k*2.9,2.12,front-.15,2.10,.14,.20,roof);}

  box('roof fascia rear',x,h-.035,z+d/2+.045,w+.06,.15,.10,accent,true);
  for(const k of [-1,1]){box('roof fascia side',x+k*(w/2+.045),h-.035,z,.10,.15,d,accent);box('corner pilaster',x+k*(w/2-.17),1.45,front-.035,.25,2.9,.09,accent);box('base trim',x+k*2.875,.15,front-.035,3.15,.25,.09,accent);
   const wx=x+k*2.9,wy=1.42;for(const r of [-1,1]){box('window frame',wx+r*.945,wy,front-.045,.11,1.40,.12,accent);box('window frame',wx,wy+r*.645,front-.045,1.99,.11,.12,accent);}box('window reflection',wx-.40,wy+.27,front-.133,.12,.49,.014,white).rotation.z=-.40;
   box('window mullion',wx,wy,front-.15,.075,1.18,.045,cream);box('window rail',wx,wy,front-.15,1.77,.07,.045,cream);box('window sill',wx,.76,front-.12,2.07,.12,.27,roof);
   box('door jamb',x+k*1.29,1.23,front-.025,.08,2.42,.08,accent);}
  box('door lintel',x,2.49,front-.045,2.70,.12,.13,accent);
  const sy=h-.45;box('shop fascia',x,sy,front-.085,w-.55,.56,.15,accent);
  const tex=new B.DynamicTexture('shop sign '+s.name,{width:512,height:96},scene,true);const ctx=tex.getContext();ctx.fillStyle=s.accent;ctx.fillRect(0,0,512,96);ctx.strokeStyle=s.roof;ctx.lineWidth=4;ctx.strokeRect(5,5,502,86);ctx.font='bold 42px sans-serif';ctx.fillStyle='#fff5e8';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s.name,256,48,480);tex.update();const signMat=new B.StandardMaterial('shop sign material '+s.name,scene);signMat.diffuseTexture=tex;signMat.emissiveTexture=tex;signMat.specularColor=new C(0,0,0);signMat.backFaceCulling=false;
  put(B.MeshBuilder.CreatePlane('shop sign',{width:w-.73,height:.49},scene),x,sy,front-.17,signMat);
  if(kind!=='lab')for(let i=0;i<11;i++){const a=box('sloped striped awning',x+(i-5)*.70,2.37,front-.46,.70,.12,.91,i%2?icing:color);a.rotation.x=-.16;box('awning scallop',x+(i-5)*.70,2.25,front-.91,.69,.16,.07,i%2?icing:color);}
  else {box('lab canopy',x,2.40,front-.40,7.7,.16,.82,accent);box('lab luminous edge',x,2.40,front-.84,7.7,.07,.06,cyan);for(const k of [-1,1])box('lab light pillar',x+k*3.9,1.3,front-.08,.14,2.25,.12,cyan);}
  // Side/rear wall windows and shallow wall features.
  for(const k of [-1,1]){for(const q of [-1.7,1.7]){for(const r of [-1,1]){box('side window trim',x+k*(w/2+.025),1.75+r*.43,z+q,.08,.08,1.35,accent);box('side window trim',x+k*(w/2+.025),1.75,z+q+r*.63,.08,.94,.08,accent);}}}
  // Counters with displays: all physical cabinet volumes have collision boxes.
  s.counters.forEach((b,k)=>{volume('interior cabinet',{...b,top:b.top-.07},accent);box('countertop',b.x,b.top-.035,b.z,b.w,.07,b.d,roof);for(let j=0;j<4;j++){const xx=b.x+(j-1.5)*.43,zz=b.z;if(kind==='choco'){box('pastry tray',xx,.91,zz,.33,.05,.40,cream);sphere('pastry',xx,1.04,zz,.22,j%2?gold:pink);}else if(kind==='fizz'){cyl('soda cup',xx,1.04,zz,.30,.17,.22,j%2?pink:glass);cyl('cup lid',xx,1.20,zz,.035,.24,.24,cream);}else if(kind==='lab'){put(B.MeshBuilder.CreatePolyhedron('lab sample',{type:1,size:.15},scene),xx,1.08,zz,cyan);}else sphere('gummy display',xx,1.04,zz,.30,[pink,gold,glass,color][j]);}
   // Wall-hugging shelf within the counter footprint.
   box('wall shelf',b.x,1.82,z+d/2-.28,b.w,.10,.20,accent);for(let j=0;j<4;j++)box('shelf package',b.x+(j-1.5)*.44,2.0,z+d/2-.28,.27,.26,.13,[pink,gold,glass,roof][j]);});
  // Identity details embedded in the wall or high above the door; no new roof barriers.
  if(kind==='gummy'){for(const k of [-1,1])for(let j=0;j<3;j++)sphere('gummy facade button',x+k*(3.58+j*.16),2.12+j*.11,front-.12,.19,[pink,gold,glass][j]);}
  if(kind==='choco'){for(let i=0;i<13;i++)box('chocolate frosting drip',x+(i-6)*.64,h-.12-(i%3)*.06,front-.10,.35,.23+(i%3)*.10,.10,roof);}
  if(kind==='fizz'){for(const k of [-1,1]){sphere('fizz bubble',x+k*3.83,2.05,front-.13,.35,glass);sphere('fizz bubble small',x+k*3.52,2.23,front-.13,.20,cream);}}
  if(kind==='lab'){for(const k of [-1,1]){box('lab wall stripe',x+k*3.4,.46,front-.10,1.1,.07,.07,cyan);box('lab ceiling light',x+k*2.4,h-.12,z,2.2,.04,.20,cyan);}}
 }
 // Cafe patio, solid table bodies and plaza seating.
 ground('cafe patio',24.1,-11.3,4.6,3.2,paving,.034);
 for(const t of cafeTables){volume('cafe table',{...t,top:t.top-.10},mat('#bde8e9'));box('tabletop',t.x,t.top-.05,t.z,t.w,.10,t.d,cream);cyl('table umbrella pole',t.x,1.52,t.z,1.30,.08,.08,dark);cyl('candy umbrella',t.x,2.18,t.z,.44,1.7,.20,pink,true,8);}
 volume('plaza fountain',fountain,dark);box('fountain surface',0,.648,24,4.8,.025,3.6,glass);for(const k of [-1,1]){box('fountain rim',k*2.50,.615,24,.20,.075,4,cream);box('fountain rim',0,.615,24+k*1.90,5.0,.075,.20,cream);}
 cyl('fountain plinth',0,.93,24,.54,1.25,.80,icing,true);put(B.MeshBuilder.CreatePolyhedron('plaza sugar crystal',{type:1,size:.74},scene),0,1.65,24,cyan,true);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;const b=cyl('fountain water arc',Math.cos(a)*1.05,.93,24+Math.sin(a)*.80,.65,.045,.045,cyan);b.rotation.z=Math.cos(a)*.58;b.rotation.x=-Math.sin(a)*.58;}
 for(const b of benches){volume('bench seat',{...b,top:b.top-.08},mat('#d6a16e'));box('bench cushion',b.x,b.top-.04,b.z,b.w,.08,b.d,cream);box('bench back',b.x,1.0,b.z+.27,b.w,.38,.08,mat('#b47b5e'));}
 for(const step of labCore.layout.steps){volume('Lab stair foundation',{...step,top:step.top-.06},mat('#b8d9d3'));box('Lab stair tread',step.x,step.top-.03,step.z,step.w,.06,step.d,cream);}
 const art={sphere:(n,x,y,z,d,m)=>sphere(n,x,y,z,d,m,false),cylinder:(n,x,y,z,h,bot,top,m,k)=>cyl(n,x,y,z,h,bot,top,m,false,k),tube:(n,pts,r,m)=>put(B.MeshBuilder.CreateTube(n,{path:pts.map(p=>new B.Vector3(...p)),radius:r,tessellation:5,cap:B.Mesh.CAP_ALL},scene),0,0,0,m),mat:hex=>mat(hex)};
 for(let i=0;i<trees.length;i++){const t=trees[i];cyl('city tree trunk',t.x,1.25,t.z,2.5,.62,.48,mat('#87452f'),true,10);window.XCandyEnvironment.crown(art,t.x,.55,t.z,2.5,['cotton','lollipop','sprinkle','gumdrop'][i],i,.85);}

 // Planted borders, stones and small blooms give the town a softer transition into the island.
 for(const k of [-1,1])for(let j=0;j<7;j++){const x=k<0&&j<2?-29.05:k*28,z=-24+j*8;if(k===1&&z>=8)continue;ground('city planted border',x,z,1.5,3.1,mat('#8e9b72'),.036);for(let i=0;i<3;i++){const xx=x+Math.sin(i*2.4)*.4,zz=z+(i-1)*.7;const shrub=sphere('city shrub',xx,.30,zz,.66,mat(['#719d77','#84af86','#96b58a'][i]));shrub.scaling.set(1,.65,1.2);sphere('city flower',xx,.51,zz,.15,[pink,gold,glass][i]);}}
 for(const sh of plans){for(const k of [-1,1]){const x=sh.x+k*(sh.w/2-.25),z=sh.z+sh.d/2-.22;box('shop stone base',x,.16,z,.38,.32,.42,mat('#b6a38d'));}for(let j=0;j<4;j++){const x=sh.x+(j-1.5)*1.6;box('roof terrace edging',x,sh.height+.29,sh.z+sh.d/2-.16,1.35,.08,.20,mat('#b4a696'));}}

 // Low garden beds are painted ground, with tiny decorative sprouts away from routes and loot.
 for(const x0 of [-10.6,10.6])for(const z0 of [-24,24]){if(x0>0&&z0>0)continue;const move=x0<0&&z0<0,x=move?-7.5:x0,z=move?-32.4:z0;ground('garden soil',x,z,3.0,1.8,mat('#98755d'),.032);for(let j=0;j<5;j++){const xx=x+(j-2)*.52;const zz=z+(j%2?.28:-.28);cyl('garden stem',xx,.15,zz,.25,.09,.09,mint);sphere('candy flower',xx,.34,zz,.26,[pink,gold,cyan][j%3]);}}
 // Two-part mountains with matching radius at the seam, no overlapping frosting.
 for(let i=0;i<14;i++){const a=i*Math.PI/7,h=6+(i%4)*2,r=7+(i%3);const x=Math.cos(a)*64,z=Math.sin(a)*64,base=-1,split=h*.70;const m=[pink,gold,glass,mat('#ae7959')][i%4];backdrop.push(cyl('distant candy mountain',x,base+split/2,z,split,r*2,r*2*(1-split/h),m,false,6),cyl('mountain frosting',x,base+split+(h-split)/2,z,h-split,r*2*(1-split/h),0,icing,false,6));}
 // Batch static geometry by material + shadow status to limit draw calls. Leave the ground separate.
 if(B.Mesh&&typeof B.Mesh.MergeMeshes==='function'){
  const castSet=new Set(casters),groups=new Map();
  for(const m of all){if(m.name==='city ground'||backdrop.includes(m))continue;const key=m.material.name+'|'+castSet.has(m);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);}
  for(const group of groups.values()){if(group.length<2)continue;const cast=castSet.has(group[0]);const merged=B.Mesh.MergeMeshes(group,true,true,undefined,false,false);if(!merged)continue;merged.name='city batch '+merged.material.name;merged.isPickable=false;merged.receiveShadows=true;for(const m of group){all.splice(all.indexOf(m),1);const i=casters.indexOf(m);if(i>=0)casters.splice(i,1);}all.push(merged);if(cast)casters.push(merged);}
 }
 const armoryArt=root.XCandyArmory.create(B,scene),labArt=labCore.create(B,scene),streetlights=streetlightCore.create(B,scene,lampPlacements);
 let visualTier={lab:100,lamps:65},visualTime=1;
 function setQuality(tier){visualTier=tier;visualTime=1;}
 function updateVisuals(p,dt){visualTime+=dt;if(visualTime<.20)return;visualTime=0;labArt.update(p,visualTier.lab);streetlights.update(p,visualTier.lamps);}
 function setEnabled(on,islandMode=false){for(const m of all)m.setEnabled(on);for(const m of backdrop)m.setEnabled(on&&!islandMode);armoryArt.setEnabled(on,islandMode);labArt.setEnabled(on,islandMode);streetlights.setEnabled(on,islandMode);visualTime=1;}
 setEnabled(false);return{chests:cityChests,boxes:boxes.map(b=>({...b})),layout,casters,setEnabled,setQuality,updateVisuals,armory:armoryArt,lab:labArt,streetlights};
};})(globalThis);

