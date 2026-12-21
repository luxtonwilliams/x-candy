/* Original X Candy buildings. Pure geometry/placement plan shared by actual meshes and collision. */
(function(root){'use strict';
 const variants={cottage:{w:6.4,d:5.8,levels:1,r:5.1},shop:{w:8.0,d:6.8,levels:1,r:5.9},townhouse:{w:9.2,d:9.4,levels:2,r:7.0}};
 const palettes={choco:['#b18468','#dcb393','#775748','#f3dec8'],snow:['#aabac9','#d6e1e5','#7493a9','#f7f4e8'],coast:['#d0a46f','#eac898','#4e9295','#f8e7c7'],harbor:['#c99e72','#e8c7a0','#54888e','#f1dfc5'],lab:['#7c91ab','#b7c6ce','#525b80','#e3f0e9'],falls:['#80b7b6','#c7dfd3','#6b9da3','#f5ebd9'],gummy:['#78b59c','#c4e0b8','#557f72','#f9e8d5'],lollipop:['#d89ec1','#f0c2cb','#956c99','#f7e4d6'],plaza:['#b9a2c4','#ddc9d7','#756787','#f6e8d8'],city:['#af9fbb','#cdd6dc','#686a8b','#f3ebda']};
 const roofRise=seed=>1.15+(Math.abs(seed)%3)*.23;
 const pick=i=>i%6===1||i%6===4?'townhouse':i%3===2?'shop':'cottage';
 const style=(kind,seed)=>{const p=palettes[kind]||palettes.gummy;return {wall:p[0],upper:p[1],roof:p[2],cream:p[3],trim:'#eadac0',glass:'#91bfd0',wood:'#ab8061',dark:'#584b51',accent:seed%2?'#dca1ad':'#80b4ab',floor:'#d3b38f',stone:'#b7a18c',lamp:'#fff0bf',bronze:'#b48750'};};
 function plan({x=0,z=0,y=0,kind='gummy',variant='cottage',seed=0,ground=()=>y}={}){
  const v=variants[variant]||variants.cottage,{w,d,levels}=v,H=3.30,t=.26,parts=[],boxes=[],chests=[],palette=style(kind,seed);
  function part(name,xx,zz,ww,dd,lo,hi,material,solid=false,step=false,rot=0){
   if(ww<=.001||dd<=.001||hi-lo<=.001)return;
   const b={name,x:x+xx,z:z+zz,w:ww,d:dd,bottom:y+lo,top:y+hi,material,rotation:rot,step:!!step};
   parts.push(b);if(solid)boxes.push({name,x:b.x,z:b.z,w:ww,d:dd,bottom:b.bottom,top:b.top,...(step?{step:true}:{})});return b;
  }
  function collider(name,xx,zz,ww,dd,lo,hi,step=false){boxes.push({name,x:x+xx,z:z+zz,w:ww,d:dd,bottom:y+lo,top:y+hi,...(step?{step:true}:{})});}
  const left=-w/2,right=w/2,front=-d/2,back=d/2,roofY=levels*H,balconyX=-.85;
  // Thick plinth follows the actual ground below the footprint.
  let low=-.20;for(const a of [-1,0,1])for(const b of [-1,0,1])low=Math.min(low,ground(x+a*w/2,z+b*d/2)-y-.14);
  part('foundation',0,0,w,d,low,0,'stone',true,true);
  part('foundation coping',0,0,w+.07,d+.07,-.11,.004,'cream');
  part('interior floor finish',0,0,w-2*t,d-2*t,-.012,.012,'floor');
  // Entry stoop. Every rise is at most 0.30m and physically supports the player.
  const approach=ground(x,z+front-1.25)-y,risers=Math.min(5,Math.max(0,Math.ceil(Math.max(0,-approach)/.27)-1));
  if(risers)for(let n=0;n<risers;n++){const top=-(risers-n)*Math.max(.14,Math.min(.27,-approach/(risers+1))),zz=front-(risers-n-.5)*.43;part('entry stair',0,zz,2.35,.46,Math.min(low,approach-.05,top-.13),top,'stone',true,true);part('entry stair nosing',0,zz-.18,2.4,.14,top-.07,top,'cream');}
  // Real segmented windows: lower wall, lintel, glazed opening, casing and sill.
  function panel(axis,fixed,a,b,base,material,hasWindow){
   const mid=(a+b)/2,len=b-a,win=Math.min(variant==='shop'?1.8:1.43,len-.48);
   function slab(n,p,q,lo,hi,m,solid=true,thick=t,offset=0){if(axis==='x')part(n,(p+q)/2,fixed+offset,q-p,thick,base+lo,base+hi,m,solid);else part(n,fixed+offset,(p+q)/2,thick,q-p,base+lo,base+hi,m,solid);}
   if(!hasWindow||win<.72){slab('plastered wall',a,b,0,H,material);return;}
   const l=mid-win/2,r=mid+win/2,lo=variant==='shop'?.80:.92,hi=variant==='shop'?2.22:2.30;
   slab('wall column',a,l,0,H,material);slab('wall column',r,b,0,H,material);slab('window sill wall',l,r,0,lo,material);slab('window lintel wall',l,r,hi,H,material);
   const sign=fixed<0?-1:1;
   slab('window glass',l,r,lo,hi,'glass',true,.075,-sign*.045);
   slab('window casing',l-.09,l+.09,lo-.07,hi+.09,'cream',false,t+.07,sign*.025);slab('window casing',r-.09,r+.09,lo-.07,hi+.09,'cream',false,t+.07,sign*.025);
   slab('window casing',l-.10,r+.10,hi-.05,hi+.08,'cream',false,t+.08,sign*.025);slab('window ledge',l-.14,r+.14,lo-.12,lo+.03,'trim',false,t+.20,sign*.07);
   slab('window mullion',mid-.035,mid+.035,lo,hi,'cream',false,t+.08,sign*.025);
   slab('window transom',l,r,(lo+hi)/2-.035,(lo+hi)/2+.035,'cream',false,t+.08,sign*.025);
   slab('window lintel cap',l-.15,r+.15,hi+.08,hi+.18,'trim',false,t+.16,sign*.05);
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
   if(levels===2&&n===1){
    const a=balconyX-1.0,b=balconyX+1.0;panel('x',back-t/2,left+t,a,base,wall,true);panel('x',back-t/2,b,right-t,base,wall,true);part('balcony door lintel',balconyX,back-t/2,2.0,t,base+2.42,base+H,wall,true);
    for(const k of [-1,1])part('balcony door jamb',balconyX+k*1.045,back+.015,.105,.14,base,base+2.43,'cream');part('balcony door head',balconyX,back+.015,2.22,.18,base+2.40,base+2.54,'cream');
   }else{panel('x',back-t/2,left+t,0,base,wall,true);panel('x',back-t/2,0,right-t,base,wall,true);}
   // Layered courses and corner pilasters give walls thickness and rhythm.
   for(const xx of [left+.14,right-.14])for(const zz of [front-.035,back+.035]){part('facade corner pilaster',xx,zz,.25,.18,base+.08,base+H-.13,'cream');part('pilaster foot',xx,zz,.32,.24,base+.03,base+.27,'stone');part('pilaster cap',xx,zz,.34,.24,base+H-.34,base+H-.12,'trim');}
   for(const zz of [front-.045,back+.045])if(n>0)part('belt course',0,zz,w+.10,.12,base-.10,base+.015,'stone');
   for(const zz of [front-.06,back+.06])part('facade cornice',0,zz,w+.2,.16,base+H-.22,base+H-.05,n?'roof':'trim');
   for(const xx of [left-.06,right+.06])part('facade cornice',xx,0,.16,d+.13,base+H-.22,base+H-.05,n?'roof':'trim');
   // Furnished rooms with clear walkways and reachable chest alcoves.
   const cabinetX=left+.62, cabinetZ=0;
   part('interior cabinet',cabinetX,cabinetZ,.75,1.36,base,base+.74,'wood',true);
   part('interior cabinet counter',cabinetX,cabinetZ,.86,1.47,base+.74,base+.85,'cream',true);
   part('interior cabinet doors',cabinetX+.38,cabinetZ,.06,1.12,base+.15,base+.67,'accent');
   for(const k of [-1,1])part('cabinet handle',cabinetX+.42,cabinetZ+k*.23,.07,.15,base+.41,base+.46,'bronze');
   part('interior ceiling light backing',-.20,0,.61,.61,base+H-.29,base+H-.21,'dark');part('interior warm ceiling globe',-.20,0,.47,.47,base+H-.35,base+H-.26,'lamp');
   part('interior wall skirting',left+t+.032,0,.07,d-2*t,base+.025,base+.14,'wood');part('interior wall skirting',right-t-.032,0,.07,d-2*t,base+.025,base+.14,'wood');
   part('interior rug',-.25,front+2.0,1.45,1.3,base+.014,base+.035,'accent');
   if(levels===1){
    part('interior back bench',0,back-.57,2.1,.58,base,base+.51,'wood',true);
    part('interior bench cushion',0,back-.57,2.15,.61,base+.51,base+.62,'accent',true);
    part('interior wall shelf',0,back-.32,1.9,.35,base+1.72,base+1.84,'trim',true);
    // Window-side seating stays against the wall and outside both chest alcoves.
    part('interior chair base',right-.83,.23,.73,.77,base,base+.37,'wood',true);part('interior chair cushion',right-.83,.23,.78,.80,base+.37,base+.48,'accent',true);part('interior chair back',right-.49,.23,.15,.8,base+.48,base+1.03,'wood',true);
    for(let j=0;j<4;j++)part('interior books',-.64+j*.32,back-.32,.21,.22,base+1.84,base+2.07+(j%3)*.07,j%2?'accent':'wood');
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
   part('upper bench cushion',left+.85,front+1.06,1.14,.67,H+.56,H+.67,'accent',true);
   part('ground floor sofa',left+1.05,front+1.13,1.54,.77,0,.48,'wood',true);part('sofa cushion',left+1.05,front+1.13,1.55,.79,.48,.60,'accent',true);part('sofa back',left+1.05,front+.79,1.55,.15,.60,1.09,'accent',true);
   // Outdoor balcony is a real extension of the upper floor with a continuous guard.
   const bw=3.35,depth=1.66,outer=back+depth,x0=balconyX-bw/2,x1=balconyX+bw/2;
   part('balcony slab',balconyX,back+depth/2,bw,depth,H-.24,H,'stone',true,true);
   part('balcony threshold',balconyX,back-t/2,2.0,t+.04,H-.20,H,'stone',true,true);
   part('balcony fascia',balconyX,outer-.02,bw+.12,.13,H-.25,H-.08,'cream');
   for(const k of [-1,1]){
    part('balcony side top handrail',balconyX+k*bw/2,back+depth/2,.12,depth,H+.84,H+.98,'wood');
    part('balcony side base rail',balconyX+k*bw/2,back+depth/2,.10,depth,H+.08,H+.17,'wood');
    collider('balcony guard side',balconyX+k*bw/2,back+depth/2,.12,depth,H,H+.98);
    for(let j=0;j<4;j++)part('balcony baluster',balconyX+k*bw/2,back+.14+j*(depth-.28)/3,.075,.075,H+.15,H+.86,'bronze');
    part('balcony support corbel',balconyX+k*1.18,back+.16,.24,.56,H-.78,H-.22,'stone');
   }
   for(const hh of [.10,.87])part('balcony front rail',balconyX,outer,bw+.13,.13,H+hh,H+hh+.13,'wood');
   for(let j=0;j<8;j++)part('balcony front baluster',x0+.09+j*(bw-.18)/7,outer,.080,.080,H+.19,H+.89,'bronze');
   collider('balcony front guard',balconyX,outer,bw+.13,.13,H,H+1.0);
  }
  // Distinct silhouettes: pitched cottages, awning storefronts, tiered townhouse cornices.
  part('roof deck',0,0,w+.34,d+.34,roofY,roofY+.23,'cream',true);
  if(variant==='cottage'){
   const rise=roofRise(seed),half=w/2+.32,angle=Math.atan(rise/half),len=Math.hypot(half,rise);
   for(const k of [-1,1]){
    part('sloped cottage roof',k*half/2,0,len,d+.75,roofY+.23+rise/2-.10,roofY+.23+rise/2+.10,'roof',false,false,-k*angle);
    for(const zz of [front-.39,back+.39])part('gable rake fascia',k*half/2,zz,len+.07,.13,roofY+.23+rise/2-.14,roofY+.23+rise/2+.03,'trim',false,false,-k*angle);
    part('eave gutter',k*(half+.015),0,.14,d+.77,roofY+.12,roofY+.29,'dark');
   }
   const gableBase=roofY+.23+rise*(1-w/(2*half));for(const k of [-1,1]){part('gable lower wall',0,k*(d/2-.035),w,.21,roofY+.23,gableBase,'upper');const g=part('continuous gable',0,k*(d/2-.035),w,.21,gableBase,roofY+.23+rise,'upper');g.shape='gable';}
   part('cottage ridge',0,0,.22,d+.60,roofY+.23+rise-.065,roofY+.23+rise+.11,'trim',true);
   // Narrow collider strips approximate the sloped surface without a floating roof plane.
   const strips=24,dx=(w+.60)/strips;
   for(let i=0;i<strips;i++){const xx=-(w+.45)/2+(i+.5)*dx,h=roofY+.33+rise*Math.max(0,1-Math.abs(xx)/half);collider('pitched roof surface',xx,0,dx,d+.70,roofY+.23,h,true);}
   if(seed%2===0){part('chimney',-w*.25,d*.19,.58,.57,roofY+.72,roofY+rise+.62,'wood',true);part('chimney coping',-w*.25,d*.19,.73,.71,roofY+rise+.57,roofY+rise+.70,'stone',true);}
  }else{
   for(const k of [-1,1]){part('roof coping',0,k*(d/2+.13),w+.40,.18,roofY+.20,roofY+.51,'roof',true);part('roof coping',k*(w/2+.13),0,.18,d+.24,roofY+.20,roofY+.51,'roof',true);}
   if(levels===2){part('roof upper pavilion',0,back-1.04,2.5,1.5,roofY+.23,roofY+1.20,'upper',true);part('pavilion cornice',0,back-1.04,2.76,1.75,roofY+1.20,roofY+1.39,'roof',true);}
   for(let i=0;i<7;i++){const ww=.56;const m=part('striped entrance canopy',(i-3)*ww,front-.57,ww+.014,1.19,2.48,2.61,i%2?'trim':'accent',false);m.rotationX=-.16;}
   part('canopy fascia',0,front-1.14,4.0,.12,2.31,2.47,'roof');
   if(variant==='shop'){part('shop signboard',0,front-.15,3.78,.15,2.79,3.15,'dark');const sign=part('shop lettering',0,front-.231,3.64,.025,2.83,3.10,'cream');sign.shape='sign';sign.label=({gummy:'GUMMY GROCER',lab:'SUGAR SUPPLY',coast:'COVE MARKET',harbor:'HARBOR GOODS',falls:'FROSTING CAFE',choco:'COCOA BAKERY',snow:'SUMMIT STORE',lollipop:'BUBBLE BOUTIQUE',plaza:'PLAZA SWEETS',city:'SUGAR MARKET'})[kind]||'CANDY MARKET';}
  }
  // A raised doorway threshold with no blocked headroom.
  part('entry threshold',0,front-.10,2.18,.26,-.09,.016,'trim');
  return {x,z,y,w,d,levels,variant,seed,palette,parts,boxes,chests,roofRise:roofRise(seed),balcony:levels===2?{x:x+balconyX,z:z+back+.77,top:y+H}:null,stairs:levels===2?{x:x+(right-t-1.92+right-t)/2,zStart:z+front+1.55,zEnd:z+front+1.55+11*.54,top:y+H}:null};
 }
 function chestClear(q,boxes,limit=245){return Number.isFinite(q.y)&&Math.abs(q.x)<=limit&&Math.abs(q.z)<=limit&&!boxes.some(b=>Math.abs(q.x-b.x)<b.w/2+.53&&Math.abs(q.z-b.z)<b.d/2+.48&&q.y+.045<b.top&&q.y+.93>b.bottom);}
 const api={variants,pick,plan,chestClear,roofRise};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyArchitecture=api;
})(globalThis);
