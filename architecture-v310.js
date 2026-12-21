/* Original X Candy buildings. Pure geometry/placement plan shared by actual meshes and collision. */
(function(root){'use strict';
 const variants={cottage:{w:6.4,d:5.8,levels:1,r:5.1},shop:{w:8.0,d:6.8,levels:1,r:5.9},townhouse:{w:9.2,d:9.4,levels:2,r:7.0}};
 const palettes={choco:['#b18468','#dcb393','#775748','#f3dec8'],snow:['#aabac9','#d6e1e5','#7493a9','#f7f4e8'],coast:['#d0a46f','#eac898','#4e9295','#f8e7c7'],harbor:['#c99e72','#e8c7a0','#54888e','#f1dfc5'],lab:['#7c91ab','#b7c6ce','#525b80','#e3f0e9'],falls:['#80b7b6','#c7dfd3','#6b9da3','#f5ebd9'],gummy:['#78b59c','#c4e0b8','#557f72','#f9e8d5'],lollipop:['#d89ec1','#f0c2cb','#956c99','#f7e4d6'],plaza:['#b9a2c4','#ddc9d7','#756787','#f6e8d8'],city:['#af9fbb','#cdd6dc','#686a8b','#f3ebda']};
 const pick=i=>i%6===1||i%6===4?'townhouse':i%3===2?'shop':'cottage';
 const style=(kind,seed)=>{const p=palettes[kind]||palettes.gummy;return {wall:p[0],upper:p[1],roof:p[2],cream:p[3],trim:'#f4dfc5',glass:'#79b8c7',wood:'#ac8064',dark:'#584752',accent:seed%2?'#e79db9':'#82c6b5',floor:'#dac1a1'};};
 function plan({x=0,z=0,y=0,kind='gummy',variant='cottage',seed=0,ground=()=>y}={}){
  const v=variants[variant]||variants.cottage,{w,d,levels}=v,H=3.30,t=.26,parts=[],boxes=[],chests=[],palette=style(kind,seed);
  function part(name,xx,zz,ww,dd,lo,hi,material,solid=false,step=false,rot=0){
   if(ww<=.001||dd<=.001||hi-lo<=.001)return;
   const b={name,x:x+xx,z:z+zz,w:ww,d:dd,bottom:y+lo,top:y+hi,material,rotation:rot,step:!!step};
   parts.push(b);if(solid)boxes.push({name,x:b.x,z:b.z,w:ww,d:dd,bottom:b.bottom,top:b.top,...(step?{step:true}:{})});return b;
  }
  function collider(name,xx,zz,ww,dd,lo,hi,step=false){boxes.push({name,x:x+xx,z:z+zz,w:ww,d:dd,bottom:y+lo,top:y+hi,...(step?{step:true}:{})});}
  const left=-w/2,right=w/2,front=-d/2,back=d/2,roofY=levels*H;
  // Thick plinth follows the actual ground below the footprint.
  let low=-.20;for(const a of [-1,0,1])for(const b of [-1,0,1])low=Math.min(low,ground(x+a*w/2,z+b*d/2)-y-.14);
  part('foundation',0,0,w,d,low,0,'wood',true,true);
  part('interior floor finish',0,0,w-2*t,d-2*t,-.012,.012,'floor');
  // Entry stoop. Every rise is at most 0.30m and physically supports the player.
  const approach=ground(x,z+front-1.25)-y,risers=Math.min(5,Math.max(0,Math.ceil(Math.max(0,-approach)/.27)-1));
  if(risers)for(let n=0;n<risers;n++){const top=-(risers-n)*Math.max(.14,Math.min(.27,-approach/(risers+1))),zz=front-(risers-n-.5)*.43;part('entry stair',0,zz,2.35,.46,Math.min(low,approach-.05),top,'cream',true,true);}
  // Real segmented windows: lower wall, lintel, glazed opening, casing and sill.
  function panel(axis,fixed,a,b,base,material,hasWindow){
   const mid=(a+b)/2,len=b-a,win=Math.min(1.38,len-.35);
   function slab(n,p,q,lo,hi,m,solid=true,thick=t,offset=0){if(axis==='x')part(n,(p+q)/2,fixed+offset,q-p,thick,base+lo,base+hi,m,solid);else part(n,fixed+offset,(p+q)/2,thick,q-p,base+lo,base+hi,m,solid);}
   if(!hasWindow||win<.72){slab('plastered wall',a,b,0,H,material);return;}
   const l=mid-win/2,r=mid+win/2,lo=1.02,hi=2.18;
   slab('wall column',a,l,0,H,material);slab('wall column',r,b,0,H,material);slab('window sill wall',l,r,0,lo,material);slab('window lintel wall',l,r,hi,H,material);
   slab('window glass',l,r,lo,hi,'glass',true,.08);
   const sign=fixed<0?-1:1;
   slab('window casing',l-.09,l+.09,lo-.07,hi+.09,'cream',false,t+.07,sign*.025);slab('window casing',r-.09,r+.09,lo-.07,hi+.09,'cream',false,t+.07,sign*.025);
   slab('window casing',l-.10,r+.10,hi-.05,hi+.08,'cream',false,t+.08,sign*.025);slab('window ledge',l-.14,r+.14,lo-.12,lo+.03,'trim',false,t+.20,sign*.07);
   slab('window mullion',mid-.035,mid+.035,lo,hi,'cream',false,t+.08,sign*.025);
  }
  const door=2.05;
  for(let n=0;n<levels;n++){
   const base=n*H,wall=n?'upper':'wall';
   if(n===0){
    panel('x',front+t/2,left,-door/2,base,wall,true);panel('x',front+t/2,door/2,right,base,wall,true);
    part('door lintel',0,front+t/2,door,t,base+2.45,base+H,wall,true);
    for(const k of [-1,1])part('door casing',k*(door/2+.04),front-.035,.15,.16,base,base+2.47,'cream');
    part('door surround',0,front-.04,door+.30,.20,base+2.38,base+2.53,'cream');
   }else{
    panel('x',front+t/2,left,0,base,wall,true);panel('x',front+t/2,0,right,base,wall,true);
   }
   for(const k of [-1,1]){const xx=k*(w/2-t/2);panel('z',xx,front+t,0,base,wall,true);panel('z',xx,0,back-t,base,wall,true);}
   panel('x',back-t/2,left+t,0,base,wall,true);panel('x',back-t/2,0,right-t,base,wall,true);
   // Layered courses and corner pilasters give walls thickness and rhythm.
   for(const xx of [left+.14,right-.14])for(const zz of [front-.035,back+.035])part('facade corner trim',xx,zz,.23,.17,base+.08,base+H-.13,'cream');
   for(const zz of [front-.06,back+.06])part('facade cornice',0,zz,w+.2,.16,base+H-.22,base+H-.05,n?'roof':'trim');
   for(const xx of [left-.06,right+.06])part('facade cornice',xx,0,.16,d+.13,base+H-.22,base+H-.05,n?'roof':'trim');
   // Furnished rooms with clear walkways and reachable chest alcoves.
   const cabinetX=left+.62, cabinetZ=0;
   part('interior cabinet',cabinetX,cabinetZ,.75,1.36,base,base+.74,'wood',true);
   part('interior cabinet counter',cabinetX,cabinetZ,.86,1.47,base+.74,base+.85,'cream',true);
   part('interior cabinet doors',cabinetX+.38,cabinetZ,.06,1.12,base+.15,base+.67,'accent');
   part('interior rug',-.25,front+2.0,1.45,1.3,base+.014,base+.035,'accent');
   if(levels===1){
    part('interior back bench',0,back-.57,2.1,.58,base,base+.51,'wood',true);
    part('interior bench cushion',0,back-.57,2.15,.61,base+.51,base+.62,'accent',true);
    part('interior wall shelf',0,back-.32,1.9,.35,base+1.72,base+1.84,'trim',true);
   }
   chests.push({x:x+left+1.15,z:z+back-1.16,y:y+base,inside:true,level:n+1,name:variant});
   if(variant==='shop'||(levels===2&&n===0))chests.push({x:x+right-(levels===2?3.15:1.15),z:z+front+1.20,y:y+base,inside:true,level:n+1,name:variant});
  }
  if(levels===2){
   // A furnished upstairs floor and an open stairwell inside the right-hand wall.
   const split=right-t-1.92,l=left+t,rr=right-t,stairX=(split+rr)/2,runStart=front+1.55,tread=.54,count=11,runEnd=runStart+count*tread;
   part('upper floor main', (l+split)/2,0,split-l,d-2*t,H-.21,H,'floor',true,true);
   part('upper floor front',(split+rr)/2,(front+t+runStart)/2,rr-split,runStart-front-t,H-.21,H,'floor',true,true);
   part('upper landing',(split+rr)/2,(runEnd+back-t)/2,rr-split,back-t-runEnd,H-.21,H,'floor',true,true);
   for(let i=0;i<count;i++){const h=(i+1)*H/count;part('interior stair',stairX,runStart+(i+.5)*tread,1.74,tread+.005,0,h,'wood',true,true);part('interior stair nosing',stairX,runStart+(i+.10)*tread,1.76,.10,h-.035,h,'cream');}
   // Guardrail is solid at walking height; leave a generous opening at the landing.
   const length=runEnd-runStart-.38;
   part('stairwell railing',split-.045,(runStart+runEnd-.38)/2,.095,length,H,H+.88,'trim',true);
   part('stairwell rail cap',split-.045,(runStart+runEnd-.38)/2,.16,length,H+.87,H+.97,'roof');
   part('upper interior bench',left+.85,front+1.06,1.12,.65,H,H+.56,'wood',true);
  }
  // Distinct silhouettes: pitched cottages, awning storefronts, tiered townhouse cornices.
  part('roof deck',0,0,w+.34,d+.34,roofY,roofY+.23,'cream',true);
  if(variant==='cottage'){
   const rise=.92,half=w/2+.32,angle=Math.atan(rise/half),len=Math.hypot(half,rise);
   for(const k of [-1,1])part('sloped cottage roof',k*half/2,0,len,d+.58,roofY+.23+rise/2-.10,roofY+.23+rise/2+.10,'roof',false,false,-k*angle);
   part('cottage ridge',0,0,.22,d+.60,roofY+.23+rise-.065,roofY+.23+rise+.11,'trim',true);
   // Narrow collider strips approximate the sloped surface without a floating roof plane.
   const strips=12,dx=(w+.45)/strips;
   for(let i=0;i<strips;i++){const xx=-(w+.45)/2+(i+.5)*dx,h=roofY+.27+rise*Math.max(0,1-Math.abs(xx)/half);collider('pitched roof surface',xx,0,dx,d+.36,roofY+.23,h,true);for(const k of [-1,1])part('gable fill',xx,k*(d/2-.03),dx,.18,roofY+.23,h-.06,'upper');}
   if(seed%2===0)part('chimney',-w*.25,d*.19,.52,.52,roofY+.72,roofY+1.67,'wood',true);
  }else{
   for(const k of [-1,1]){part('roof coping',0,k*(d/2+.13),w+.40,.18,roofY+.20,roofY+.51,'roof',true);part('roof coping',k*(w/2+.13),0,.18,d+.24,roofY+.20,roofY+.51,'roof',true);}
   if(levels===2){part('roof upper pavilion',0,back-1.04,2.5,1.5,roofY+.23,roofY+1.20,'upper',true);part('pavilion cornice',0,back-1.04,2.76,1.75,roofY+1.20,roofY+1.39,'roof',true);}
   for(let i=0;i<7;i++){const ww=.56;part('striped entrance canopy',(i-3)*ww,front-.57,ww+.014,1.12,2.38,2.52,i%2?'trim':'accent',false);}
   part('canopy fascia',0,front-1.13,4.0,.11,2.30,2.49,'roof');
  }
  // A raised doorway threshold with no blocked headroom.
  part('entry threshold',0,front-.10,2.18,.26,-.09,.016,'trim');
  return {x,z,y,w,d,levels,variant,palette,parts,boxes,chests,stairs:levels===2?{x:x+(right-t-1.92+right-t)/2,zStart:z+front+1.55,zEnd:z+front+1.55+11*.54,top:y+H}:null};
 }
 function chestClear(q,boxes,limit=245){return Number.isFinite(q.y)&&Math.abs(q.x)<=limit&&Math.abs(q.z)<=limit&&!boxes.some(b=>Math.abs(q.x-b.x)<b.w/2+.53&&Math.abs(q.z-b.z)<b.d/2+.48&&q.y+.045<b.top&&q.y+.93>b.bottom);}
 const api={variants,pick,plan,chestClear};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyArchitecture=api;
})(globalThis);
