/* X Candy V0.3 — non-solid challenge markers, independent challenge state. */
(function(root){'use strict';
 const point=(x,z,y=0,r=1.35)=>({x,z,y,r});
 const modes={
  free:{name:'Free Explore',description:'Explore the candy field at your own pace.',points:[]},
  obstacle:{name:'Timed Obstacle Course',description:'Follow the rings in order. Jump onto the candy platforms and return to the finish.',points:[point(-7,-3),point(-7,0,.65,1.15),point(-7,5,1.15,1.15),point(-7,10,1.65,1.15),point(-3,12),point(3,12),point(5,5),point(0,-8)]},
  jump:{name:'Jumping Challenge',description:'Land on three candy blocks of increasing height. Only grounded landings count.',points:[point(-7,0,.65,1.2),point(-7,5,1.15,1.2),point(-7,10,1.65,1.2)]},
  movement:{name:'Movement Course',description:'Follow the ground rings. Practice sprinting, turning and precise movement.',points:[point(0,-15,0,1.1),point(9,-14,0,1.1),point(16,-10,0,1.1),point(17,0,0,1.1),point(14,8,0,1.1),point(7,13,0,1.1),point(-3,14,0,1.1),point(-13,8,0,1.1),point(-18,-2,0,1.1),point(-8,-11,0,1.1),point(0,-8,0,1.1)]},
  crystals:{name:'Crystal Collection',description:'Find all eight glowing crystals in any order. The compass points toward the nearest one.',points:[point(-10,-16),point(12,-17),point(20,-7),point(20,7),point(12,20),point(-10,20),point(-20,8),point(-19,-10)]}
 };
 const fresh=mode=>({mode,elapsed:0,collected:new Set(),finished:false});
 const eligible=(p,q)=>p.grounded&&Math.abs(p.y-q.y)<.09&&Math.hypot(p.x-q.x,p.z-q.z)<=q.r;
 function targets(s){const points=modes[s.mode].points;if(s.finished||!points.length)return [];return s.mode==='crystals'?points.map((_,i)=>i).filter(i=>!s.collected.has(i)):[s.collected.size];}
 function tick(s,p,dt){if(s.finished||s.mode==='free')return false;s.elapsed+=Math.max(0,Number.isFinite(dt)?dt:0);let changed=false;for(const i of targets(s)){if(eligible(p,modes[s.mode].points[i])){s.collected.add(i);changed=true;}}if(s.collected.size===modes[s.mode].points.length)s.finished=true;return changed;}
 const recordKey='xcandy.training.records.v1';
 function load(storage){try{const raw=JSON.parse(storage.getItem(recordKey)||'{}');const result={};for(const k of Object.keys(modes)){if(k!=='free'&&Number.isFinite(raw?.[k])&&raw[k]>=0)result[k]=raw[k];}return result;}catch{return {};}}
 function save(storage,records){try{storage.setItem(recordKey,JSON.stringify(records));return true;}catch{return false;}}
 function fmt(t){if(!Number.isFinite(t))return '—';const cs=Math.round(t*100);return `${Math.floor(cs/6000)}:${String(Math.floor(cs/100)%60).padStart(2,'0')}.${String(cs%100).padStart(2,'0')}`;}
 const core={modes,fresh,targets,tick,load,save,fmt,eligible};
 if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}
 root.XCandyTraining=function(B,scene,controls){
  const $=id=>document.getElementById(id),menu=$('trainingMenu'),list=$('trainingModes'),hud=$('trainingHud'),result=$('trainingResult');
  const V=B.Vector3,C=B.Color3;
  const mat=(n,hex)=>{const m=new B.StandardMaterial(n,scene);m.diffuseColor=C.FromHexString(hex);m.emissiveColor=C.FromHexString(hex).scale(.65);m.specularColor=new C(0,0,0);return m;};
  const ringMat=mat('training ring','#ffcf55'),gemMat=mat('training gem','#35e7f2');
  let storage;try{storage=root.localStorage;}catch{}let records=load(storage),state=fresh('free'),markers=[],selected='free',opened=false,refresh=0;
  function disposeMarkers(){for(const m of markers)m.mesh.dispose();markers=[];}
  function makeMarkers(){disposeMarkers();modes[state.mode].points.forEach((q,i)=>{const isGem=state.mode==='crystals';const mesh=isGem?B.MeshBuilder.CreatePolyhedron('training crystal '+i,{type:1,size:.42},scene):B.MeshBuilder.CreateTorus('training ring '+i,{diameter:q.r*1.6,thickness:.11,tessellation:24},scene);mesh.position.set(q.x,q.y+(isGem?.85:.09),q.z);mesh.material=isGem?gemMat:ringMat;mesh.isPickable=false;mesh.setEnabled(false);markers.push({mesh,q,i,isGem});});syncMarkers();}
  function syncMarkers(){const ids=targets(state);for(const m of markers)m.mesh.setEnabled(ids.includes(m.i));}
  function renderMenu(){list.replaceChildren();for(const [id,mode] of Object.entries(modes)){const b=document.createElement('button');b.type='button';b.className='training-choice'+(selected===id?' selected':'');b.setAttribute('aria-pressed',String(selected===id));const name=document.createElement('strong');name.textContent=mode.name;const desc=document.createElement('small');desc.textContent=mode.description;const best=document.createElement('span');best.className='training-best';best.textContent=id==='free'?'No timer':'BEST '+fmt(records[id]);b.append(name,desc,best);b.onclick=()=>{selected=id;renderMenu();};list.append(b);} $('trainingBegin').textContent=selected==='free'?'Enter Free Explore':'Start challenge';}
  function showMenu(){opened=true;controls.pause();if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();menu.hidden=false;hud.hidden=true;result.hidden=true;$('trainingResume').hidden=false;selected=state.mode;renderMenu();}
  function closeMenu(){opened=false;menu.hidden=true;result.hidden=true;hud.hidden=state.mode==='free';controls.resume();}
  function restart(){state=fresh(state.mode);refresh=0;result.hidden=true;makeMarkers();hud.hidden=opened||state.mode==='free';updateHud(null,0);}
  function begin(){state=fresh(selected);controls.reset();restart();closeMenu();}
  function updateHud(p,yaw){const mode=modes[state.mode];$('trainingName').textContent=mode.name;$('trainingTime').textContent=fmt(state.elapsed);$('trainingCount').textContent=`${state.collected.size} / ${mode.points.length}`;$('trainingRecord').textContent='Best '+fmt(records[state.mode]);const ids=targets(state);let q=null;if(p&&ids.length){q=ids.map(i=>mode.points[i]).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];}if(q){const angle=Math.atan2(q.x-p.x,q.z-p.z)-yaw;$('trainingArrow').style.transform=`rotate(${angle}rad)`;$('trainingHint').textContent=`${Math.round(Math.hypot(q.x-p.x,q.z-p.z))} m · ${q.y>0?'Land on platform':'Follow the marker'}`;}else{$('trainingArrow').style.transform='none';$('trainingHint').textContent=state.finished?'Complete!':'Find the glowing marker';}}
  function finish(){const old=records[state.mode],isBest=old===undefined||state.elapsed<old;let saved=true;if(isBest){records[state.mode]=state.elapsed;saved=save(storage,records);}controls.pause();if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();$('trainingResultTitle').textContent=isBest?'New personal best!':'Challenge complete!';$('trainingResultTime').textContent=fmt(state.elapsed);$('trainingResultText').textContent=`${modes[state.mode].name} · ${state.collected.size}/${modes[state.mode].points.length} completed`+(saved?'':' · Record kept for this session only');result.hidden=false;updateHud(null,0);}
  function update(p,yaw,dt){if(opened||state.finished||state.mode==='free')return;for(const m of markers){if(m.isGem&&m.mesh.isEnabled()){m.mesh.rotation.y+=dt*1.5;m.mesh.position.y=m.q.y+.85+Math.sin(state.elapsed*3+m.i)*.12;}}const changed=tick(state,p,dt);if(changed)syncMarkers();refresh+=dt;if(changed||refresh>.12){refresh=0;updateHud(p,yaw);}if(state.finished)finish();}
  $('trainingOpen').onclick=showMenu;$('trainingBegin').onclick=begin;$('trainingResume').onclick=()=>{if(state.finished){menu.hidden=true;opened=false;result.hidden=false;}else closeMenu();};$('trainingRetry').onclick=()=>{controls.reset();restart();closeMenu();};$('trainingBack').onclick=showMenu;
  return {open:showMenu,update,restart,enterFree:()=>{selected='free';begin();},hide:()=>{opened=false;state=fresh('free');disposeMarkers();menu.hidden=true;result.hidden=true;hud.hidden=true;},showFree:()=>{state=fresh('free');restart();},isFree:()=>state.mode==='free',isOpen:()=>opened};
 };
})(globalThis);
