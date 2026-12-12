/* Island map draws only geography, named districts and the player. */
(function(root){'use strict';
 root.XCandyIslandMap=function(){const core=root.XCandyIslandCore,mini=document.getElementById('miniCanvas'),large=document.getElementById('largeCanvas'),bg=document.createElement('canvas');bg.width=bg.height=1000;const g=bg.getContext('2d');let timer=0,zoom=1,last=null,lastYaw=0;
 const project=(x,z)=>[x+500,500-z];
 for(let z=-500;z<500;z+=10)for(let x=-500;x<500;x+=10){const [a,b]=project(x,z+10);g.fillStyle=Math.max(Math.abs(x),Math.abs(z))>460?'#e9c98d':core.nearest(x,z).color;g.fillRect(a,b,10,10);}
 g.fillStyle='#75cadd';g.fillRect(592,25,16,950);g.strokeStyle='#f7e5bf';g.lineWidth=9;g.lineCap='round';for(const [x,z,a,b] of core.roads){g.beginPath();g.moveTo(...project(x,z));g.lineTo(...project(a,b));g.stroke();}
 g.strokeStyle='#af815b';g.lineWidth=11;for(const z of core.bridges){g.beginPath();g.moveTo(...project(86,z));g.lineTo(...project(114,z));g.stroke();}
 g.fillStyle='#75cadd';g.fillRect(0,0,1000,20);g.fillRect(0,980,1000,20);g.fillRect(0,0,20,1000);g.fillRect(980,0,20,1000);
 // The city footprint and landmark symbols are geography, not item positions.
 g.fillStyle='#bc927f';for(const x of [-19,19])for(const z of [-5,17]){const [a,b]=project(x,z);g.fillRect(a-4.5,b-4,9,8);}
 function drawOne(canvas,p,yaw,full){const c=canvas.getContext('2d'),n=canvas.width,k=full?zoom:1,span=1000/k;const [px,py]=project(p.x,p.z),cx=Math.max(span/2,Math.min(1000-span/2,px)),cy=Math.max(span/2,Math.min(1000-span/2,py)),left=cx-span/2,top=cy-span/2,scale=n/span;c.clearRect(0,0,n,n);c.drawImage(bg,left,top,span,span,0,0,n,n);c.textAlign='center';c.textBaseline='middle';c.font=full?'bold 13px system-ui':'bold 9px system-ui';for(const r of core.regions){const [a,b]=project(r.x,r.z),x=(a-left)*scale,y=(b-top)*scale;if(x<0||x>n||y<0||y>n)continue;c.fillStyle='#49365e';c.beginPath();c.arc(x,y,full?4:2.4,0,Math.PI*2);c.fill();if(full){const w=c.measureText(r.name).width+12;c.fillStyle='#302641';c.fillRect(x-w/2,y-25,w,18);c.fillStyle='#fff';c.fillText(r.name,x,y-16);}}c.save();c.translate((px-left)*scale,(py-top)*scale);c.rotate(yaw);c.beginPath();c.moveTo(0,-12);c.lineTo(7,8);c.lineTo(0,4);c.lineTo(-7,8);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#34224e';c.lineWidth=2;c.stroke();c.restore();c.fillStyle='#302641';c.font='bold 12px system-ui';c.fillText('N',n-12,13);}
 function draw(p,yaw,full=false){last={x:p.x,z:p.z};lastYaw=yaw;drawOne(mini,p,yaw,false);if(full)drawOne(large,p,yaw,true);}
 function setZoom(delta){zoom=Math.max(1,Math.min(4,zoom+delta));document.getElementById('mapZoomLabel').textContent=zoom.toFixed(1)+'×';if(last)drawOne(large,last,lastYaw,true);}
 return{draw,setZoom,update(p,yaw,dt){timer+=dt;if(timer>=.12){timer=0;draw(p,yaw);}}};};
})(globalThis);
