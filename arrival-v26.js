/* Virtual Candy Island arrival rules: deterministic, shared by the player and CPUs. */
(function(root){'use strict';
const rules=Object.freeze({freefallSpeed:16,glideSpeed:11.5,fallLimit:20,glideFall:3.6,forcedHeight:19,minimumFreefall:.65});
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function floorAt(p,terrain){let floor=terrain.height(p.x,p.z);if(terrain.waterAt?.(p.x,p.z))floor=Math.max(floor,-.88);for(const b of terrain.nearby?.(p)||terrain.boxes||[]){if(Math.abs(p.x-b.x)<b.w/2+1.2&&Math.abs(p.z-b.z)<b.d/2+1.2&&b.top<=p.y+1)floor=Math.max(floor,b.top);}return floor;}
function begin(p){Object.assign(p,{arrivalMode:'freefall',freefall:true,gliding:false,grounded:false,vy:0,arrivalAge:0,arrivalLock:false,arrivalRequested:false});return p;}
function deploy(p){if(p.arrivalMode!=='freefall')return false;p.arrivalMode='glide';p.arrivalLock=true;p.freefall=false;p.gliding=true;return true;}
function tick(p,terrain,dt,request=false,threshold=rules.forcedHeight){if(!p.arrivalMode||p.grounded)return; p.arrivalAge=(p.arrivalAge||0)+dt; if(p.arrivalMode!=='freefall')return;if(request)p.arrivalRequested=true;
 const height=p.y-floorAt(p,terrain);if(height<=Math.max(rules.forcedHeight,threshold)||(p.arrivalRequested&&p.arrivalAge>=rules.minimumFreefall))deploy(p);
}
function finish(p){p.arrivalMode=null;p.freefall=false;p.gliding=false;p.arrivalLock=false;p.arrivalRequested=false;}
function chooseLandings(bots,route,passenger,terrain,random){
 const reserved=[];const edge=(terrain.limit||245)-12;
 // Stagger departures across the whole route, then alternate lateral destinations.
 for(let i=0;i<bots.length;i++){
   const b=bots[i],fraction=.10+.80*(i+random()*.85)/bots.length;
   b.departAt=route.seconds*fraction;
   const start=passenger(route,b.departAt,b.seat),side=i%2?1:-1;
   const localHeight=Math.max(25,start.y-terrain.height(start.x,start.z));
   const maxRange=clamp(42+(localHeight-25)*.75,48,86);
   let best=null,bestScore=-Infinity;
   for(let j=0;j<100;j++){
     const angle=route.dir+side*(.55+random()*2.15),r=25+random()*(maxRange-25),q={x:clamp(start.x+Math.sin(angle)*r,-edge,edge),z:clamp(start.z+Math.cos(angle)*r,-edge,edge)};
     if(terrain.height(q.x,q.z)<-.20||terrain.waterAt?.(q.x,q.z)||(terrain.boxes||[]).some(o=>Math.abs(q.x-o.x)<o.w/2+2&&Math.abs(q.z-o.z)<o.d/2+2))continue;
     const spread=reserved.length?Math.min(...reserved.map(x=>dist(q,x))):60,sideways=Math.abs((q.x-start.x)*Math.cos(route.dir)-(q.z-start.z)*Math.sin(route.dir));const score=Math.min(spread,50)*1.5+Math.min(sideways,45)+random()*8;
     if(score>bestScore){best=q;bestScore=score;}if(spread>30&&sideways>30&&j>10)break;
   }
   b.landing=best||{x:clamp(start.x,-edge,edge),z:clamp(start.z,-edge,edge)};reserved.push(b.landing);
   // Each CPU chooses a different earlier deployment point or waits for the automatic one.
   b.deployHeight=rules.forcedHeight+random()*10; b.heading=Math.atan2(b.landing.x-start.x,b.landing.z-start.z);
 }
}
const api={rules,floorAt,begin,deploy,tick,finish,chooseLandings};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyArrival=api;
})(globalThis);
