/* X Candy V3.0.2 — X Plaza activity terminal and live showcase.
   Uses the existing offline career, mode launcher, character, and native V2 stage asset. */
(function(root){'use strict';
 const modes={
  royale:['Candy Royale','20 competitors on Candy Island.','Competition','Offline match','Candy Island'],
  crystal:['Crystal Rush','Collect crystals and improve your personal best.','Challenge','60 seconds','Sky Stadium'],
  exp:['Island Expedition','Explore all ten named locations and finish your route.','Adventure','Timed discovery','Candy Island'],
  explore:['Free Explore','Discover the island at your own pace.','Exploration','No time limit','Candy Island'],
  train:['Training Grounds','Practice movement or complete four timed challenges.','Practice','Personal records','Training Grounds'],
  coliseum:['Coliseum Tour','Walk through the full-size xCandy Coliseum.','Landmark tour','Free explore','X Plaza'],
  lab:['Lab Tour','Visit the walk-in xCandy Lab in Sugar City.','Landmark tour','Free explore','Sugar City'],
  armory:['Armory Tour','Explore the interior gallery at xCandy Armory.','Landmark tour','Free explore','Sugar City']
 };
 root.XCandyLobbyV2=function(B,scene,camera,world,trainingScenery,career,selectTab){
  const $=id=>document.getElementById(id),V=B.Vector3,C=B.Color3;
  const stage=new B.TransformNode('X Plaza showcase V3',scene),fallback=new B.TransformNode('X Plaza lightweight podium',scene),native=new B.TransformNode('X Plaza native stage',scene);
  fallback.parent=stage;native.parent=stage;native.setEnabled(false);stage.setEnabled(false);
  let shown=false,oldStates=[],rotation=0,angle=0,celebration=0,clock=0,preview='',previewTime=0,loaded=false,loading=false,motion=true,theme='day',dirty=true,savedViewport=null,savedFov=.9,savedClear=null;
  const savedScale=world.avatar.scaling.clone(),viewportEl=$('v3Viewport');
  const read=(key,fallback)=>{try{return localStorage.getItem(key)||fallback;}catch{return fallback;}},store=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
  const reduce=!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  motion=read('xcandy.lobby.motion',reduce?'off':'on')!=='off';theme=read('xcandy.lobby.theme','day')==='twilight'?'twilight':'day';
  // The compact original-model fallback is available immediately, even before the GLB loads.
  function mat(name,hex,emissive=false){const m=new B.StandardMaterial(name,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(.11,.11,.11);if(emissive)m.emissiveColor=C.FromHexString(hex).scale(.7);return m;}
  const plum=mat('Plaza podium plum','#594465'),cream=mat('Plaza porcelain','#f6dce3'),teal=mat('Plaza luminous mint','#6ee4d8',true),pink=mat('Plaza luminous rose','#f777c1',true),navy=mat('Plaza dusk base','#35324f');
  function mesh(builder,name,options,parent,x,y,z,material){const m=B.MeshBuilder[builder](name,options,scene);m.parent=parent;m.position.set(x,y,z);m.material=material;m.isPickable=false;m.receiveShadows=false;return m;}
  mesh('CreateCylinder','Showcase foundation',{diameter:12,height:.16,tessellation:36},fallback,0,-.12,0,navy);
  mesh('CreateCylinder','Porcelain platform',{diameter:4.4,height:.30,tessellation:36},fallback,0,.15,0,plum);
  mesh('CreateCylinder','Showcase top',{diameter:3.9,height:.14,tessellation:36},fallback,0,.37,0,cream);
  mesh('CreateTorus','Podium mint inlay',{diameter:4.23,thickness:.085,tessellation:36},fallback,0,.24,0,teal);
  mesh('CreateTorus','Podium rose inlay',{diameter:3.86,thickness:.045,tessellation:36},fallback,0,.45,0,pink);
  for(const side of [-1,1]){
   mesh('CreateCylinder','Plaza accent pedestal',{height:1.45,diameterTop:.32,diameterBottom:.66,tessellation:8},fallback,side*3.4,.64,-1.9,plum);
   mesh('CreatePolyhedron','Candy prism',{type:1,size:.65},fallback,side*3.4,1.7,-1.9,side===1?pink:teal);
   mesh('CreateCylinder','Pillar mint ring',{height:.10,diameter:.57,tessellation:8},fallback,side*3.4,1.25,-1.9,teal);
  }
  const accents=[];
  for(let i=0;i<6;i++){const m=mesh('CreatePolyhedron','Showcase floating candy '+i,{type:1,size:.12+(i%3)*.03},stage,0,0,0,i%2?pink:teal);accents.push(m);}
  function motionLabel(){$('lobbyMotion').textContent='Lobby animation: '+(motion?'On':'Off');$('lobbyMotion').setAttribute('aria-pressed',String(motion));}
  function themeLabel(){const day=theme==='day';$('v3StageTheme').textContent=day?'Daylight':'Twilight';$('v3StageTheme').setAttribute('aria-label','Showcase lighting: '+(day?'daylight. Switch to twilight':'twilight. Switch to daylight'));}
  function applyTheme(){themeLabel();if(!shown)return;const day=theme==='day';scene.clearColor=day?new B.Color4(.63,.78,.88,1):new B.Color4(.14,.10,.26,1);teal.emissiveColor=C.FromHexString(day?'#54c2bc':'#61f5e4').scale(day?.55:.95);pink.emissiveColor=C.FromHexString(day?'#dc659e':'#ff8ad9').scale(day?.55:.95);}
  function line(parent,label,value){const el=document.createElement('div');el.className='v2-goal';const a=document.createElement('span'),b=document.createElement('b');a.textContent=label;b.textContent=value;el.append(a,b);parent.append(el);}
  function refresh(){
   const c=career.getCareer(),xp=c.xp%500,level=1+Math.floor(c.xp/500);$('v2XpBar').style.width=(xp/5)+'%';$('v2XpLabel').textContent=xp+' / 500 XP to next level';$('v2XpTrack').setAttribute('aria-valuenow',String(xp));
   const goals=[['Finish an Island Expedition',c.completed>0?'✓ Done':'0 / 1'],['Complete a Crystal Rush',c.crystalRuns>0?'✓ Done':'0 / 1'],['Unlock a new outfit',c.ownedSkins.length>1?'✓ Done':'0 / 1']];
   for(const id of ['v2QuestList','v2QuickQuests']){const box=$(id);box.replaceChildren();for(const [label,value] of goals)line(box,label,value);}
   const pass=$('v2PassLevels');pass.replaceChildren();for(const n of [1,5,10,15,20])line(pass,'Level '+n,level>=n?'✓ Reached':'Upcoming');
   const shop=$('v2ShopList');shop.replaceChildren();for(const s of root.XCandySkinData.skins)line(shop,s.name,c.ownedSkins.includes(s.id)?'Owned':s.price+' coins');
  }
  function studio(on){$('v3Studio').hidden=!on;$('v3StudioToggle').setAttribute('aria-expanded',String(on));if(on)$('v3StudioClose').focus();else if(shown)$('v3StudioToggle').focus();}
  function updateMode(id,open=true,userInitiated=false){
   const m=modes[id];if(!m)return;$('v2ModeSelect').value=id;$('lobbyPlayPanel').dataset.mode=id;$('v2ModeName').textContent=m[0];$('v2ModeDesc').textContent=m[1];$('v3ModeCategory').textContent=m[2];$('v3ModeTime').textContent=m[3];$('v3ModeLocation').textContent=m[4];$('v3ArmoryPreview').hidden=id!=='armory';store('xcandy.lobby.activity.v302',id);
   if(open)selectTab('Play');if(userInitiated&&root.matchMedia?.('(max-width: 820px)').matches) $('lobbyPlayPanel').scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
  }
  function restoreMode(){let id=read('xcandy.lobby.activity.v302','royale');if(!modes[id])id='royale';$(id+'Mode').click();}
  for(const id of Object.keys(modes))$(id+'Mode').addEventListener('click',e=>updateMode(id,true,e.isTrusted));
  $('v2ModeSelect').onchange=()=>{const id=$('v2ModeSelect').value;if(modes[id])$(id+'Mode').click();};
  // Lobby receives its own viewport: the live model is framed inside the central panel,
  // not obscured by the activity rail. Restore the original viewport before any match.
  const mark=()=>{dirty=true;};root.addEventListener('resize',mark);$('help').addEventListener('scroll',mark,{passive:true});
  if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(mark);ro.observe(viewportEl);}
  function fitViewport(){
   if(!dirty)return;dirty=false;
   const c=$('game').getBoundingClientRect(),r=viewportEl.getBoundingClientRect(),left=Math.max(c.left,r.left),right=Math.min(c.right,r.right),top=Math.max(c.top,r.top),bottom=Math.min(c.bottom,r.bottom),w=Math.max(1,right-left),h=Math.max(1,bottom-top);
   if(c.width<=0||c.height<=0)return;
   const x=Math.max(0,Math.min(1-1/c.width,(left-c.left)/c.width)),y=Math.max(0,Math.min(1-1/c.height,(c.bottom-bottom)/c.height));
   camera.viewport=new B.Viewport(x,y,Math.min(w/c.width,1-x),Math.min(h/c.height,1-y));
   const aspect=r.width/Math.max(1,r.height),distance=aspect<.69?8.6:aspect<.9?7.9:7.15;
   camera.fov=.61;camera.position.set(0,3.0,distance);camera.setTarget(new V(0,1.60,0));
  }
  function leave(){
   if(!shown)return;shown=false;preview='';previewTime=0;celebration=0;studio(false);stage.setEnabled(false);trainingScenery.forEach((m,i)=>m.setEnabled(oldStates[i]));world.avatar.scaling.copyFrom(savedScale);if(savedViewport)camera.viewport=savedViewport;camera.fov=savedFov;if(savedClear)scene.clearColor=savedClear;dirty=true;
  }
  function frame(dt){
   if($('help').hidden)return false;
   if(!shown){shown=true;oldStates=trainingScenery.map(m=>m.isEnabled());trainingScenery.forEach(m=>m.setEnabled(false));stage.setEnabled(true);savedViewport=camera.viewport;savedFov=camera.fov;savedClear=scene.clearColor;world.avatar.scaling.copyFrom(savedScale);world.avatar.scaling.scaleInPlace(1.30);rotation=angle=celebration=clock=0;preview='';previewTime=0;applyTheme();dirty=true;}
   fitViewport();
   if(motion)clock+=dt;celebration=Math.max(0,celebration-dt);previewTime=Math.max(0,previewTime-dt);if(!previewTime)preview='';
   angle+=(rotation-angle)*Math.min(1,dt*9);world.avatar.position.set(0,.485,0);world.avatar.rotation.y=angle+(motion?Math.sin(clock*1.2)*.06:0);
   for(let i=0;i<accents.length;i++){const a=i*Math.PI/3+clock*.42,r=2.65+(i%2)*.28,m=accents[i];m.position.set(Math.cos(a)*r,.79+(i%3)*.31+.12*Math.sin(clock*1.7+i),Math.sin(a)*r);m.rotation.y=a;m.rotation.x=.26*Math.sin(clock+i);}
   return true;
  }
  async function load(){
   if(loaded||loading)return;loading=true;$('v2StageStatus').textContent='Showcase ready · loading plaza';
   try{if(!B.SceneLoader?.ImportMeshAsync)throw Error('GLB loader unavailable');const result=await B.SceneLoader.ImportMeshAsync('','./','X-Candy-Lobby-Stage-V2.glb',scene);const nodes=[...result.meshes,...(result.transformNodes||[])];for(const n of nodes)if(!n.parent)n.parent=native;let count=0;for(const light of result.lights||[])light.setEnabled(false);for(const m of result.meshes){m.isPickable=false;m.receiveShadows=false;if(m.getTotalVertices()>0)count++;}if(!count)throw Error('Empty plaza');loaded=true;fallback.setEnabled(false);native.setEnabled(true);$('v2StageStatus').textContent='3D X Plaza · ready';}
   catch(e){native.setEnabled(false);fallback.setEnabled(true);$('v2StageStatus').textContent='Lightweight showcase · ready';console.warn('Lobby plaza fallback',e);}finally{loading=false;}
  }
  $('v2OpenLocker').onclick=()=>selectTab('Locker');$('v2OpenQuests').onclick=()=>selectTab('Quests');$('v3OpenSettings').onclick=()=>selectTab('Settings');
  $('v2Rotate').onclick=()=>{rotation+=Math.PI/4;};$('v2Celebrate').onclick=()=>{preview='';previewTime=0;celebration=4.1;};
  $('v3StudioToggle').onclick=()=>studio($('v3Studio').hidden);$('v3StudioClose').onclick=()=>studio(false);
  $('v3PreviewPlay').onclick=()=>{const name=$('v3PreviewSelect').value;if(!root.XCandyPlayerMotionV3?.previews.includes(name))return;celebration=0;preview=name;previewTime=(root.XCandyPlayerMotionV3.durations[name]||4.2)+.12;studio(false);};
  $('lobbyMotion').onclick=()=>{motion=!motion;store('xcandy.lobby.motion',motion?'on':'off');motionLabel();};
  $('v3StageTheme').onclick=()=>{theme=theme==='day'?'twilight':'day';store('xcandy.lobby.theme',theme);applyTheme();};motionLabel();themeLabel();
  if(typeof MutationObserver!=='undefined'){const observer=new MutationObserver(refresh);for(const id of ['careerLevel','careerXP','careerCoins'])observer.observe($(id),{childList:true,characterData:true,subtree:true});}
  refresh();return{load,frame,leave,refresh,restoreMode,celebrating:()=>shown&&celebration>0,animationPreview:()=>previewTime>0?preview:'',onStage:()=>shown};
 };
})(globalThis);
