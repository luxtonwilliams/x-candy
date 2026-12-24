/* X Candy V3.1.2: screen-height driven third-person framing. Visual camera only. */
(function(root){'use strict';
 const FOV=.80,WIDE_FOV=.90,HEAD=1.867,HEEL=.20,SOLE=.049,TARGET_Y=1.81,HEEL_ROW=.99;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 function compose({x=0,y=0,z=0,yaw=0,pitch=.40,shoulder=false,freefall=false,gliding=false,swimming=false,riding=false,aspect=16/9}={}){
  const wide=!!(freefall||gliding||swimming||riding);
  const tilt=shoulder?clamp(pitch-.30,-.35,.55):freefall?Math.max(.52,pitch):pitch;
  // Keep the normal look controls and existing equipped-item shoulder placement.
  // At ordinary look angles, solve distance from the desired near-heel screen row.
  const fov=wide?WIDE_FOV:FOV,side=shoulder?Math.min(1.02,Math.max(.40,aspect*.62)):0;
  const h=wide?(shoulder?1.60:1.35):TARGET_Y;
  const ideal=(TARGET_Y-HEEL)*(Math.cos(tilt)/(2*Math.tan(FOV/2)*(HEEL_ROW-.5))-Math.sin(tilt));
  // Extreme look-down angles are allowed to reveal the feet instead of forcing the camera into the model.
  const dist=wide?(shoulder?4.8:6.5):clamp(ideal,2.15,4.7);
  const target={x:x+Math.cos(yaw)*side,y:y+h,z:z-Math.sin(yaw)*side};
  const goal={x:target.x-Math.sin(yaw)*Math.cos(tilt)*dist,y:target.y+Math.sin(tilt)*dist+(wide&&!shoulder?.45:0),z:target.z-Math.cos(yaw)*Math.cos(tilt)*dist};
  return{target,goal,fov,dist,wide};
 }
 // Temporarily widen under wall/ceiling compression; never alter player dimensions.
 function collisionFov(base,idealDistance,actualDistance){
  if(!Number.isFinite(actualDistance)||!Number.isFinite(idealDistance)||idealDistance<=0)return base;
  const ratio=clamp(idealDistance/Math.max(.35,actualDistance),1,1.85);
  return Math.min(1.14,2*Math.atan(Math.tan(base/2)*ratio));
 }
 const api={compose,collisionFov,FOV,WIDE_FOV,HEAD,HEEL,SOLE,TARGET_Y,HEEL_ROW};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyCamera=api;
})(globalThis);
