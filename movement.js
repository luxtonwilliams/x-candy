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
  const priorGround=ground(p.x,p.z),wasOnTerrain=terrain&&p.grounded&&Math.abs(p.y-priorGround)<.06;
  const nx=clamp(p.x+dx*speed*dt,-limit,limit); if(!blocked(nx,p.z))p.x=nx;
  const nz=clamp(p.z+dz*speed*dt,-limit,limit); if(!blocked(p.x,nz))p.z=nz;
  if(wasOnTerrain){const nextGround=ground(p.x,p.z);if(Math.abs(nextGround-priorGround)<.55)p.y=nextGround;}
  if(input.jump&&p.grounded){p.vy=J;p.grounded=false;}
  p.vy-=G*dt; const old=p.y;let next=old+p.vy*dt;
  p.grounded=false;
  if(p.vy<=0){let floor=ground(p.x,p.z);for(const b of boxes){if(overlap(p.x,p.z,b)&&old>=b.top-.025&&next<=b.top)floor=Math.max(floor,b.top);}if(next<=floor){next=floor;p.vy=0;p.grounded=true;}}
  else{for(const b of boxes){if(overlap(p.x,p.z,b)&&old+H<=b.bottom&&next+H>=b.bottom){next=Math.min(next,b.bottom-H);p.vy=0;}}}
  p.y=next;return p;
 }
 const api={player,step};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyMovement=api;
})(globalThis);
