(function(){'use strict';
 const $=id=>document.getElementById(id), canvas=$('game'),start=$('start'),status=$('status'),help=$('help'),hud=$('hud');start.disabled=true;
 function fail(message){$('error').hidden=false;$('error').textContent=message;status.textContent='Unable to start.';}
 if(!window.BABYLON){fail('Babylon.js could not load. Check your internet connection or whether your network blocks the engine CDN.');return;}
 try{
 const B=window.BABYLON,V=B.Vector3, engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true});
 const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.69,.82,.98,1);scene.ambientColor=new B.Color3(.72,.72,.72);
 scene.fogMode=B.Scene.FOGMODE_LINEAR;scene.fogStart=36;scene.fogEnd=80;scene.fogColor=new B.Color3(.69,.82,.98);
 const ambient=new B.HemisphericLight('sky light',new V(0,1,0),scene);ambient.intensity=.85;ambient.groundColor=new B.Color3(.5,.39,.58);
 const sun=new B.DirectionalLight('sun',new V(-.5,-1,.35),scene);sun.position=new V(20,35,-20);sun.intensity=.8;
 const world=window.XCandyWorld(B,scene), motion=window.XCandyMovement;
 let p=motion.player(), yaw=0,pitch=.40,active=false,high=false,shadow=null,phase=0,queued=false,lastHud=0;
 const keys=new Set();const camera=new B.FreeCamera('third person',new V(0,4,-15),scene);camera.minZ=.12;camera.maxZ=110;camera.fov=.9;scene.activeCamera=camera;
 function graphics(){engine.setHardwareScalingLevel(high?1:Math.max(1,window.devicePixelRatio||1)*1.25);if(high&&!shadow){shadow=new B.ShadowGenerator(1024,sun);shadow.usePercentageCloserFiltering=true;for(const m of world.meshes)shadow.addShadowCaster(m);}if(shadow)shadow.getShadowMap().renderList=high?world.meshes.slice():[];sun.shadowEnabled=high;$('quality').textContent='Graphics: '+(high?'High':'Low');}
 function cameraGoal(){const target=new V(p.x,p.y+1.35,p.z),dist=6.5;let goal=target.add(new V(-Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist+.45,-Math.cos(yaw)*Math.cos(pitch)*dist));
 // Pull the camera closer if a solid object sits between it and the player.
 const hit=scene.pickWithRay(new B.Ray(target,goal.subtract(target).normalize(),V.Distance(goal,target)),m=>m.name==='candy block'||m.name==='marker base');if(hit&&hit.hit&&hit.distance>.1)goal=target.add(goal.subtract(target).normalize().scale(Math.max(.5,hit.distance-.3)));
 return {target,goal};}
 function reset(){p=motion.player();yaw=0;pitch=.40;keys.clear();queued=false;phase=0;world.avatar.position.set(p.x,p.y,p.z);world.avatar.rotation.y=0;const g=cameraGoal();camera.position.copyFrom(g.goal);camera.setTarget(g.target);}
 function release(){keys.clear();queued=false;}
 function play(){active=true;help.hidden=true;hud.hidden=false;canvas.focus();if(canvas.requestPointerLock)try{const promise=canvas.requestPointerLock();if(promise&&promise.catch)promise.catch(()=>{});}catch{}}
 start.addEventListener('click',play);canvas.addEventListener('click',()=>{if(active&&document.pointerLockElement!==canvas&&canvas.requestPointerLock)try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch{}});
 window.addEventListener('keydown',e=>{if(!active||e.target.tagName==='BUTTON')return;const code=e.code;if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyR'].includes(code)){e.preventDefault();if(code==='KeyR'&&!e.repeat)reset();else if(code==='Space'&&!e.repeat)queued=true;keys.add(code);}});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas)release();});
 document.addEventListener('mousemove',e=>{if(active&&document.pointerLockElement===canvas){yaw+=e.movementX*.003;pitch=Math.max(.12,Math.min(.85,pitch+e.movementY*.002));}});
 $('reset').addEventListener('click',()=>{reset();if(active)canvas.focus();});$('quality').addEventListener('click',()=>{high=!high;graphics();if(active)canvas.focus();});
 reset();graphics();status.textContent='Ready • Keyboard and mouse recommended';start.disabled=false;
 engine.runRenderLoop(()=>{const dt=Math.min(engine.getDeltaTime()/1000,.04);if(active){yaw+=((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*dt*1.85;pitch=Math.max(.12,Math.min(.85,pitch+((keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0))*dt*.8));motion.step(p,{forward:keys.has('KeyW'),back:keys.has('KeyS'),left:keys.has('KeyA'),right:keys.has('KeyD'),sprint:keys.has('ShiftLeft')||keys.has('ShiftRight'),jump:queued},yaw,dt,world.boxes);queued=false;world.avatar.position.set(p.x,p.y,p.z);let delta=Math.atan2(Math.sin(p.heading-world.avatar.rotation.y),Math.cos(p.heading-world.avatar.rotation.y));world.avatar.rotation.y+=delta*Math.min(1,dt*15);phase+=dt*(p.sprinting?13:9);for(const l of world.limbs){let swing=p.moving&&p.grounded?Math.sin(phase)*.55*l.side:0;l.leg.rotation.x=swing;l.arm.rotation.x=-swing*.85;}const g=cameraGoal();camera.position=B.Vector3.Lerp(camera.position,g.goal,1-Math.exp(-dt*11));camera.setTarget(g.target);}
 world.crystal.rotation.y+=dt*.5;scene.render();lastHud+=dt;if(lastHud>.25){lastHud=0;$('fps').textContent=Math.round(engine.getFps())+' FPS';$('state').textContent=!p.grounded?'Airborne':p.sprinting?'Sprinting':p.moving?'Walking':'Standing';$('coords').textContent=`X ${p.x.toFixed(1)} / Y ${p.y.toFixed(1)} / Z ${p.z.toFixed(1)}`;}});
 window.addEventListener('resize',()=>engine.resize());
 }catch(e){console.error(e);fail('The 3D scene could not start. Try a browser with WebGL enabled. Details: '+e.message);}
})();
