/* Engine-independent player movement, with axis-separated collision boxes. */
(function(root){
 const R=.42, H=1.8, G=19, J=7.6, LIMIT=27;
 const overlap=(x,z,b)=>x+R>b.x-b.w/2 && x-R<b.x+b.w/2 && z+R>b.z-b.d/2 && z-R<b.z+b.d/2;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const player=()=>({x:0,y:0,z:-8,vy:0,grounded:true,heading:0,moving:false,sprinting:false});
 function step(p,input,yaw,dt,boxes,terrain=null){
  const limit=terrain?terrain.limit:LIMIT, ground=terrain?terrain.height:()=>0;
  dt=clamp(dt,0,.04); const f=(input.forward?1:0)-(input.back?1:0),s=(input.right?1:0)-(input.left?1:0);
  const len=Math.hypot(f,s)||1; const dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)/len,dz=(Math.cos(yaw)*f-Math.sin(yaw)*s)/len;
  p.moving=!!(f||s);p.sprinting=p.moving&&!!input.sprint;
  if(p.moving)p.heading=Math.atan2(dx,dz);
  const speed=(p.sprinting?7.7:4.6)*clamp(Number.isFinite(input.speedScale)?input.speedScale:1,1,1.35);
  const blocked=(x,z)=>boxes.some(b=>overlap(x,z,b)&&p.y<b.top-.015&&p.y+H>b.bottom+.015);
  // The island river and coast use the visible water surface. Only active in island terrain.
  const waterAt=(x,z)=>terrain&&(terrain.waterAt?terrain.waterAt(x,z):ground(x,z)<-.55&&((Math.abs(x-100)<7.1&&Math.abs(z)<475)||Math.max(Math.abs(x),Math.abs(z))>455));
  if(terrain){p.swimming=!!(waterAt(p.x,p.z)&&p.y<.05);p.gliding=false;}
  const rail=terrain&&(terrain.rail||{min:-100,max:-64,z:-212});
  const onRail=rail&&input.grind&&Math.abs(p.z-rail.z)<1.3&&p.x>=rail.min&&p.x<=rail.max&&Math.abs(p.y-ground(p.x,p.z))<1.3&&!input.jump;
  if(onRail){if(!p.grinding)p.railDir=Math.sin(p.heading)>=0?1:-1;const x=p.x+p.railDir*10*dt,z=rail.z;if(x>rail.min-1&&x<rail.max+1&&!boxes.some(b=>overlap(x,z,b)&&ground(x,z)+.43<b.top-.015&&ground(x,z)+.43+H>b.bottom+.015)){p.x=x;p.z=z;p.y=ground(x,z)+.43;p.vy=0;p.grounded=true;p.grinding=true;p.moving=true;p.heading=p.railDir>0?Math.PI/2:-Math.PI/2;return p;}}if(terrain)p.grinding=false;
  const priorGround=ground(p.x,p.z),wasOnTerrain=terrain&&p.grounded&&Math.abs(p.y-priorGround)<.06;
  const pace=p.swimming?speed*.65:speed;const nx=clamp(p.x+dx*pace*dt,-limit,limit); if(!blocked(nx,p.z))p.x=nx;
  const nz=clamp(p.z+dz*pace*dt,-limit,limit); if(!blocked(p.x,nz))p.z=nz;
  if(wasOnTerrain){const nextGround=ground(p.x,p.z);if(Math.abs(nextGround-priorGround)<.55)p.y=nextGround;}
  if(input.jump&&p.grounded){p.vy=J;p.grounded=false;}
  p.vy-=G*dt;if(terrain&&input.glide&&!p.grounded&&p.vy<0&&!p.swimming){p.vy=Math.max(p.vy,-2.1);p.gliding=true;} const old=p.y;let next=old+p.vy*dt;
  p.grounded=false;
  if(p.vy<=0){let floor=ground(p.x,p.z);if(waterAt(p.x,p.z))floor=Math.max(floor,-.88);for(const b of boxes){if(overlap(p.x,p.z,b)&&old>=b.top-.025&&next<=b.top)floor=Math.max(floor,b.top);}if(next<=floor){next=floor;p.vy=0;p.grounded=true;}}
  else{for(const b of boxes){if(overlap(p.x,p.z,b)&&old+H<=b.bottom&&next+H>=b.bottom){next=Math.min(next,b.bottom-H);p.vy=0;}}}
  p.y=next;if(terrain){p.swimming=!!(waterAt(p.x,p.z)&&p.y<.05);if(p.grounded)p.gliding=false;}return p;
 }
 const api={player,step};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyMovement=api;
})(globalThis);
