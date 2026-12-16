/* Island map draws only geography, named districts and the player. */
(function(root){'use strict';
 let cachedBackground=null;
 root.XCandyIslandMap=function(zone=null){const core=root.XCandyIslandCore,mini=document.getElementById('miniCanvas'),large=document.getElementById('largeCanvas'),bg=cachedBackground||document.createElement('canvas');if(!cachedBackground)bg.width=bg.height=1000;const g=bg.getContext('2d');let timer=0,zoom=1,last=null,lastYaw=0;
 const size=core.SIZE,half=size/2,unit=1000/size,project=(x,z)=>[(x+half)*unit,(half-z)*unit];
 if(!cachedBackground){
 // Draw geographic terrain and coastline from the same height samples as the world.
 for(let z=-half;z<half;z+=2.5)for(let x=-half;x<half;x+=2.5){const [a,b]=project(x,z+2.5),xx=x+1.25,zz=z+1.25;const h=core.height(xx,zz),r=core.nearest(xx,zz),edge=core.coastEdge(xx,zz);g.fillStyle=h<-.52|| (core.riverDistance(xx,zz)<core.riverWidth(zz)+3.5&&h<-.25)?'#75cadd':edge>208?'#e9c98d':r.kind==='snow'&&h>23?'#f5f9ff':r.kind==='choco'&&h>24?'#9c6c50':r.color;g.fillRect(a,b,2.5*unit,2.5*unit);}
 g.strokeStyle='#f7e5bf';g.lineWidth=8*unit;g.lineCap='round';for(const [x,z,a,b] of core.roads){g.beginPath();g.moveTo(...project(x,z));g.lineTo(...project(a,b));g.stroke();}
 g.strokeStyle='#af815b';g.lineWidth=10*unit;for(const z of core.bridges){g.beginPath();const center=core.riverCenter(z),span=Math.ceil(core.riverWidth(z)+12);g.moveTo(...project(center-span,z));g.lineTo(...project(center+span,z));g.stroke();}
 // Only the city footprint and region labels are shown, never items or chests.
 g.fillStyle='#bc927f';for(const x of [-19,19])for(const z of [-5,17]){const [a,b]=project(x,z);g.fillRect(a-4.5*unit,b-4*unit,9*unit,8*unit);}
 cachedBackground=bg;}
 function drawOne(canvas,p,yaw,full){const c=canvas.getContext('2d'),n=canvas.width,k=full?zoom:1,span=1000/k;const [px,py]=project(p.x,p.z),cx=Math.max(span/2,Math.min(1000-span/2,px)),cy=Math.max(span/2,Math.min(1000-span/2,py)),left=cx-span/2,top=cy-span/2,scale=n/span;c.clearRect(0,0,n,n);c.drawImage(bg,left,top,span,span,0,0,n,n);const ring=zone&&zone();if(ring){const [rx,ry]=project(ring.x,ring.z);c.beginPath();c.arc((rx-left)*scale,(ry-top)*scale,Math.max(.5,ring.r*unit*scale),0,Math.PI*2);c.strokeStyle='#a64cf0';c.lineWidth=full?4:2;c.stroke();}c.textAlign='center';c.textBaseline='middle';c.font=full?'bold 13px system-ui':'bold 9px system-ui';for(const r of core.regions){const [a,b]=project(r.x,r.z),x=(a-left)*scale,y=(b-top)*scale;if(x<0||x>n||y<0||y>n)continue;c.fillStyle='#49365e';c.beginPath();c.arc(x,y,full?4:2.4,0,Math.PI*2);c.fill();if(full){const label=core.towns?.find(t=>t.kind===r.kind)?.name||r.name;const w=c.measureText(label).width+12;c.fillStyle='#302641';c.fillRect(x-w/2,y-25,w,18);c.fillStyle='#fff';c.fillText(label,x,y-16);}}c.save();c.translate((px-left)*scale,(py-top)*scale);c.rotate(yaw);c.beginPath();c.moveTo(0,-12);c.lineTo(7,8);c.lineTo(0,4);c.lineTo(-7,8);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#34224e';c.lineWidth=2;c.stroke();c.restore();c.fillStyle='#302641';c.font='bold 12px system-ui';c.fillText('N',n-12,13);}
 function draw(p,yaw,full=false){last={x:p.x,z:p.z};lastYaw=yaw;drawOne(mini,p,yaw,false);if(full)drawOne(large,p,yaw,true);}
 function setZoom(delta){zoom=Math.max(1,Math.min(4,zoom+delta));document.getElementById('mapZoomLabel').textContent=zoom.toFixed(1)+'×';if(last)drawOne(large,last,lastYaw,true);}
 return{draw,setZoom,update(p,yaw,dt){timer+=dt;if(timer>=.12){timer=0;draw(p,yaw);}}};};
})(globalThis);
