/* Engine-independent player movement, with axis-separated collision boxes. */
(function(root){
 const R=.42, H=1.8, G=19, J=7.6, LIMIT=27;
 const arrival=typeof module!=='undefined'&&module.exports?require('./arrival-v26.js'):root.XCandyArrival;
 const overlap=(x,z,b)=>x+R>b.x-b.w/2 && x-R<b.x+b.w/2 && z+R>b.z-b.d/2 && z-R<b.z+b.d/2;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const player=()=>({x:0,y:0,z:-8,vy:0,grounded:true,heading:0,moving:false,sprinting:false});
 function step(p,input,yaw,dt,boxes,terrain=null){
  const limit=terrain?terrain.limit:LIMIT, ground=terrain?terrain.height:()=>0;
  const bounds=!terrain&&input.bounds?input.bounds:{minX:-limit,maxX:limit,minZ:-limit,maxZ:limit};
  dt=clamp(dt,0,.04); const f=Number.isFinite(input.moveY)?clamp(input.moveY,-1,1):(input.forward?1:0)-(input.back?1:0),s=Number.isFinite(input.moveX)?clamp(input.moveX,-1,1):(input.right?1:0)-(input.left?1:0);
  const len=Math.max(1,Math.hypot(f,s)); const dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)/len,dz=(Math.cos(yaw)*f-Math.sin(yaw)*s)/len;
  const arrivalMode=terrain&&!p.grounded?p.arrivalMode:null;const ar=arrival.rules;p.moving=!!(f||s);p.sprinting=!arrivalMode&&p.moving&&!!input.sprint;
  if(p.moving)p.heading=Math.atan2(dx,dz);
  const speed=arrivalMode?(arrivalMode==='freefall'?ar.freefallSpeed:ar.glideSpeed):(p.sprinting?7.7:4.6)*clamp(Number.isFinite(input.speedScale)?input.speedScale:1,1,1.35);
  // Reduce expensive repeated solid checks to the player's swept local footprint.
  const reach=Math.max(1.25,speed*dt+.65);boxes=boxes.filter(b=>Math.abs(b.x-p.x)<=b.w/2+reach&&Math.abs(b.z-p.z)<=b.d/2+reach);
  const blockedAt=(x,z,y)=>boxes.some(b=>overlap(x,z,b)&&y<b.top-.015&&y+H>b.bottom+.015);
  function advance(x,z){if(!blockedAt(x,z,p.y)){p.x=x;p.z=z;return;}if(!p.grounded||arrivalMode||p.swimming)return;let top=p.y;for(const b of boxes)if(b.step&&overlap(x,z,b)&&b.top>p.y+.015&&b.top-p.y<=.36)top=Math.max(top,b.top);if(top>p.y&&!blockedAt(x,z,top)){p.x=x;p.z=z;p.y=top;}}
  // The island river and coast use the visible water surface. Only active in island terrain.
  const waterAt=(x,z)=>terrain&&(terrain.waterAt?terrain.waterAt(x,z):ground(x,z)<-.55&&((Math.abs(x-100)<7.1&&Math.abs(z)<475)||Math.max(Math.abs(x),Math.abs(z))>455));
  if(terrain){p.swimming=!!(waterAt(p.x,p.z)&&p.y<.05);p.gliding=false;p.freefall=arrivalMode==='freefall';}
  const rail=terrain&&(terrain.rail||{min:-100,max:-64,z:-212});
  const onRail=!arrivalMode&&rail&&input.grind&&Math.abs(p.z-rail.z)<1.3&&p.x>=rail.min&&p.x<=rail.max&&Math.abs(p.y-ground(p.x,p.z))<1.3&&!input.jump;
  if(onRail){if(!p.grinding)p.railDir=Math.sin(p.heading)>=0?1:-1;const x=p.x+p.railDir*10*dt,z=rail.z;if(x>rail.min-1&&x<rail.max+1&&!boxes.some(b=>overlap(x,z,b)&&ground(x,z)+.43<b.top-.015&&ground(x,z)+.43+H>b.bottom+.015)){p.x=x;p.z=z;p.y=ground(x,z)+.43;p.vy=0;p.grounded=true;p.grinding=true;p.moving=true;p.heading=p.railDir>0?Math.PI/2:-Math.PI/2;return p;}}if(terrain)p.grinding=false;
  const priorGround=ground(p.x,p.z),wasOnTerrain=terrain&&p.grounded&&Math.abs(p.y-priorGround)<.06;
  const pace=p.swimming?speed*.65:speed;const nx=clamp(p.x+dx*pace*dt,bounds.minX,bounds.maxX); if(Math.abs(nx-p.x)>1e-7)advance(nx,p.z);
  const nz=clamp(p.z+dz*pace*dt,bounds.minZ,bounds.maxZ); if(Math.abs(nz-p.z)>1e-7)advance(p.x,nz);
  if(wasOnTerrain&&Math.abs(p.y-priorGround)<.06){const nextGround=ground(p.x,p.z);if(Math.abs(nextGround-priorGround)<.55&&!blockedAt(p.x,p.z,nextGround))p.y=nextGround;}
  // Descending a marked riser follows its top rather than briefly falling between treads.
  if(p.grounded&&!input.jump&&!arrivalMode&&!p.swimming){let floor=ground(p.x,p.z);let marked=false;for(const b of boxes)if(overlap(p.x,p.z,b)&&b.top<=p.y+.025&&b.top>=p.y-.36){if(b.top>floor){floor=b.top;marked=!!b.step;}else if(Math.abs(b.top-floor)<.015&&b.step)marked=true;}if(marked&&p.y-floor>.015&&p.y-floor<=.36&&!blockedAt(p.x,p.z,floor))p.y=floor;}

  if(input.jump&&p.grounded){p.vy=J;p.grounded=false;}
  if(arrivalMode==='freefall')p.vy=Math.max(-ar.fallLimit,p.vy-G*dt);
  else if(arrivalMode==='glide'){p.vy+=(-ar.glideFall-p.vy)*(1-Math.exp(-dt*9));p.gliding=true;}
  else {p.vy-=G*dt;if(terrain&&input.glide&&!p.grounded&&p.vy<0&&!p.swimming){p.vy=Math.max(p.vy,-2.1);p.gliding=true;}} const old=p.y;let next=old+p.vy*dt;
  p.grounded=false;
  if(p.vy<=0){let floor=ground(p.x,p.z);if(waterAt(p.x,p.z))floor=Math.max(floor,-.88);for(const b of boxes){if(overlap(p.x,p.z,b)&&old>=b.top-.025&&next<=b.top)floor=Math.max(floor,b.top);}if(next<=floor){next=floor;p.vy=0;p.grounded=true;}}
  else{for(const b of boxes){if(overlap(p.x,p.z,b)&&old+H<=b.bottom&&next+H>=b.bottom){next=Math.min(next,b.bottom-H);p.vy=0;}}}
  p.y=next;if(terrain){p.swimming=!!(waterAt(p.x,p.z)&&p.y<.05);if(p.grounded){p.gliding=false;if(p.arrivalMode)arrival.finish(p);}}return p;
 }
 const api={player,step};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyMovement=api;
})(globalThis);
