/* V2 lobby stage and UI. Uses the existing career and mode launcher. */
(function(root){'use strict';
const modes={lab:['Lab Tour','Visit the new walk-in xCandy Lab in Sugar City'],coliseum:['Coliseum Tour','Explore the huge xCandy Coliseum at X Plaza'],armory:['Armory Tour','Walk inside the new xCandy Armory in Sugar City'],royale:['Candy Royale','20 competitors · Candy Island'],crystal:['Crystal Rush','60-second crystal collection'],exp:['Island Expedition','Discover all ten locations'],explore:['Free Explore','Explore Candy Island at your own pace'],train:['Training Grounds','Four timed challenges and free practice']};
root.XCandyLobbyV2=function(B,scene,camera,world,trainingScenery,career,selectTab){
 const $=id=>document.getElementById(id),stage=new B.TransformNode('Lobby V2 plaza',scene);stage.setEnabled(false);
 let ready=false,shown=false,oldStates=[],rotation=0,angle=0,celebration=0,clock=0,motion=true,preview='',previewTime=0;
 const V=B.Vector3; const savedScale=world.avatar.scaling.clone();
 try{motion=localStorage.getItem('xcandy.lobby.motion')!=='off';}catch{}
 function motionLabel(){$('lobbyMotion').textContent='Lobby animation: '+(motion?'On':'Off');}
 function line(parent,label,value){const el=document.createElement('div');el.className='v2-goal';const a=document.createElement('span'),b=document.createElement('b');a.textContent=label;b.textContent=value;el.append(a,b);parent.append(el);}
 function refresh(){const c=career.getCareer(),xp=c.xp%500,level=1+Math.floor(c.xp/500);$('v2XpBar').style.width=(xp/5)+'%';$('v2XpLabel').textContent=xp+' / 500 XP to next level';$('v2XpTrack').setAttribute('aria-valuenow',String(xp));
 const objectives=[['Finish an Island Expedition',Math.min(1,c.completed)+' / 1'],['Complete a Crystal Rush',Math.min(1,c.crystalRuns)+' / 1'],['Unlock a new outfit',Math.min(1,Math.max(0,c.ownedSkins.length-1))+' / 1']];
 for(const id of ['v2QuestList','v2QuickQuests']){const box=$(id);box.replaceChildren();for(const [label,value] of objectives)line(box,label,value);}
 const pass=$('v2PassLevels');pass.replaceChildren();for(const n of [1,5,10,15,20])line(pass,'Level '+n,level>=n?'Reached':'Upcoming');
 const shop=$('v2ShopList');shop.replaceChildren();for(const s of root.XCandySkinData.skins)line(shop,s.name,c.ownedSkins.includes(s.id)?'Owned':s.price+' coins');
 }
 function leave(){if(!shown)return;shown=false;preview='';previewTime=0;stage.setEnabled(false);trainingScenery.forEach((m,i)=>m.setEnabled(oldStates[i]));world.avatar.scaling.copyFrom(savedScale);camera.fov=.9;}
 function frame(dt){if(!ready||$('help').hidden)return false;if(!shown){shown=true;oldStates=trainingScenery.map(m=>m.isEnabled());trainingScenery.forEach(m=>m.setEnabled(false));stage.setEnabled(true);world.avatar.scaling.copyFrom(savedScale);world.avatar.scaling.scaleInPlace(1.30);rotation=angle=0;celebration=0;clock=0;preview='';previewTime=0;}
 clock+=dt;celebration=Math.max(0,celebration-dt);previewTime=Math.max(0,previewTime-dt);if(!previewTime)preview='';angle+=(rotation-angle)*Math.min(1,dt*9);const hop=0;
 world.avatar.position.set(0,.485+hop,0);world.avatar.rotation.y=angle+(motion?Math.sin(clock*1.2)*.075:0);const narrow=innerWidth<751;camera.fov=.65;camera.position.set(0,narrow?3.5:3.1,narrow?10.5:9.4);camera.setTarget(new V(0,narrow?1.05:1.65,0));return true;}
 async function load(){try{if(!B.SceneLoader?.ImportMeshAsync)throw Error('GLB loader unavailable');const result=await B.SceneLoader.ImportMeshAsync('','./','X-Candy-Lobby-Stage-V2.glb',scene);const nodes=[...result.meshes,...(result.transformNodes||[])];for(const n of nodes)if(!n.parent)n.parent=stage;let count=0;for(const m of result.meshes){m.isPickable=false;m.receiveShadows=false;if(m.getTotalVertices()>0)count++;}if(!count)throw Error('Empty plaza');ready=true;$('v2StageStatus').textContent='3D X PLAZA · READY';}catch(e){stage.setEnabled(false);$('v2StageStatus').textContent='Plaza unavailable · original scene';console.warn('Lobby plaza fallback',e);}}
 $('v2ModeSelect').onchange=()=>{const id=$('v2ModeSelect').value;if(!modes[id])return;$(id+'Mode').click();$('v2ModeName').textContent=modes[id][0];$('v2ModeDesc').textContent=modes[id][1];};$('v2ModeSelect').onchange();
 $('v2OpenLocker').onclick=()=>selectTab('Locker');$('v2OpenQuests').onclick=()=>selectTab('Quests');$('v2Rotate').onclick=()=>{rotation+=Math.PI/4;};$('v2Celebrate').onclick=()=>{preview='';previewTime=0;celebration=4.1;};$('v3PreviewPlay').onclick=()=>{const name=$('v3PreviewSelect').value;if(!root.XCandyPlayerMotionV3.previews.includes(name))return;celebration=0;preview=name;previewTime=(root.XCandyPlayerMotionV3.durations[name]||4.2)+.12;};$('lobbyMotion').onclick=()=>{motion=!motion;try{localStorage.setItem('xcandy.lobby.motion',motion?'on':'off');}catch{}motionLabel();};motionLabel();
 if(typeof MutationObserver!=='undefined'){const observer=new MutationObserver(refresh);for(const id of ['careerLevel','careerXP','careerCoins'])observer.observe($(id),{childList:true,characterData:true,subtree:true});}
 refresh();return{load,frame,leave,refresh,celebrating:()=>shown&&celebration>0,animationPreview:()=>previewTime>0?preview:'',onStage:()=>shown};
};
})(globalThis);
