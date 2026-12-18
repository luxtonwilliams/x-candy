/* V0.5 schematic maps: only terrain, solid scenery and player position. */
(function(root){'use strict';
 const project=(x,z,n,bounds=null)=>{const span=bounds?.span||60,cx=bounds?.centerX||0,cz=bounds?.centerZ||0;return [(x-cx+span/2)/span*n,(cz+span/2-z)/span*n];};
 if(typeof module!=='undefined'&&module.exports){module.exports={project};return;}
 root.XCandyMap=function(boxes,city=null){
 const mini=document.getElementById('miniCanvas'),large=document.getElementById('largeCanvas');let timer=0;
 const bg=document.createElement('canvas');bg.width=bg.height=600;const g=bg.getContext('2d');const n=600,span=city?.mapBounds?.span||60;const loc=(x,z,n)=>project(x,z,n,city?.mapBounds);
 g.fillStyle='#70ac94';g.fillRect(0,0,n,n);
 function rect(x,z,w,d,c){const [a,b]=loc(x-w/2,z+d/2,n);g.fillStyle=c;g.fillRect(a,b,w*n/span,d*n/span);}
 if(city){for(const r of city.streets)rect(r.x,r.z,r.w,r.d,'#e9c4b3');for(const b of city.shops)rect(b.x,b.z,b.w,b.d,b.color);if(city.armory){const a=city.armory;rect(a.mapX??a.x,a.mapZ??a.z,a.w,a.d,'#b968a6');const [x,z]=loc(a.mapX??a.x,a.mapZ??a.z,n);g.font='bold 13px system-ui';g.textAlign='center';g.fillStyle='#fff';g.fillText('ARMORY',x,z);}if(city.factory){const f=city.factory;rect(f.x,f.z,f.w,f.d,'#784537');const [x,z]=loc(f.x,f.z,n);g.font='bold 13px system-ui';g.textAlign='center';g.fillStyle='#fff';g.fillText('CHOCO FACTORY',x,z);}for(const b of city.plans.flatMap(s=>s.steps))rect(b.x,b.z,b.w,b.d,'#d9b9a1');rect(city.fountain.x,city.fountain.z,city.fountain.w,city.fountain.d,'#75d4e9');for(const t of city.trees){const [x,y]=loc(t.x,t.z,n);g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fillStyle='#397D4B';g.fill();}}else{rect(0,-10,5,26,'#f4e6bd');rect(0,15,5,16,'#f4e6bd');rect(0,5,44,4,'#f4e6bd');
 const palette=['#e788bf','#ae87df','#75d6df','#ae7959','#e7bf69'];let i=0;
 for(const b of boxes){const [x,y]=project(b.x,b.z,n);if(b.w<=.7&&b.d<=.7){g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fillStyle='#397D4B';i++;g.fill();g.strokeStyle='#334c57';g.lineWidth=1.5;g.stroke();}else{rect(b.x,b.z,b.w,b.d,palette[i++%palette.length]);g.strokeStyle='#fff1d8';g.lineWidth=2;g.strokeRect(x-b.w*5,y-b.d*5,b.w*10,b.d*10);}}
 }g.strokeStyle='#e9f4e3';g.lineWidth=3;if(city?.walkBounds){const b=city.walkBounds,[x,y]=loc(b.minX,b.maxZ,n),[a,c]=loc(b.maxX,b.minZ,n);g.strokeRect(x,y,a-x,c-y);}else g.strokeRect(30,30,540,540);g.fillStyle='#23493f';g.font='bold 22px system-ui';g.textAlign='center';g.fillText('N',300,24);
 function drawOne(canvas,p,yaw){const ctx=canvas.getContext('2d'),size=canvas.width;ctx.clearRect(0,0,size,size);ctx.drawImage(bg,0,0,size,size);const [x,y]=loc(p.x,p.z,size);ctx.save();ctx.translate(x,y);ctx.rotate(yaw);const r=size===180?8:12;ctx.beginPath();ctx.moveTo(0,-r*1.4);ctx.lineTo(r,r);ctx.lineTo(0,r*.5);ctx.lineTo(-r,r);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#34224e';ctx.lineWidth=2;ctx.stroke();ctx.restore();}
 function draw(p,yaw,full=false){drawOne(mini,p,yaw);if(full)drawOne(large,p,yaw);}
 return{draw,update(p,yaw,dt){timer+=dt;if(timer>=.1){timer=0;draw(p,yaw);}}};
 };
})(globalThis);

