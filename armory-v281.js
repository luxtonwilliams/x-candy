/* X Candy Armory: walk-in candy gallery using the supplied game-art GLB.
 * Model source axes: +Z is entrance; +X is visitor's right when looking out.
 * All colliders are simplified static building/display proxies, not render triangles.
 */
(function(root){'use strict';
 const X=-19.1,Z=-21.8,S=1.05,Y=-.14*S+.03;
 const point=(x,z)=>({x:X+z*S,z:Z+x*S});
 const local=(x,z)=>({x:(z-Z)/S,z:(x-X)/S});
 const collision=[];
 function solid(x,z,w,d,bottom,top,name){const p=point(x,z);const b={...p,w:d*S,d:w*S,bottom:Math.max(0,bottom*S+Y),top:top*S+Y,name};collision.push(b);return b;}
 const exterior=[];
 // Straight side and rear wall proxies, segmented curved storefront, open center doorway.
 exterior.push(solid(-8.9,.0,.55,12.35,0,8.65,'west wall'),solid(8.9,.0,.55,12.35,0,8.65,'east wall'),solid(0,-6.05,18,.5,0,8.65,'rear wall'));
 for(const k of [-1,1]){
  exterior.push(solid(k*7.7,6.65,2.4,.75,0,5,'curved storefront outer'),solid(k*5.4,7.24,2.5,.55,0,5,'curved storefront middle'),solid(k*3.05,6.47,.6,1.45,0,4.5,'entrance return'));
  solid(k*1.98,7.0,1.22,2.05,0,3.9,'open door leaf');
  for(const px of [3.4,5.0,9.25])solid(k*px,8.05,.6,.65,0,2.3,'forecourt display / pillar');
  solid(k*6.15,5.64,4.3,1.45,0,3.9,'front candy display');
  solid(k*6.1,1.65,3.5,1.9,0,3.0,'side candy island');
  solid(k*4.45,3.1,.8,.9,0,2.2,'gallery column');
  solid(k*7.85,3.8,1.05,1.0,0,3.4,'wall display');
 }
 solid(0,1.78,4.5,2.82,0,2.15,'central candy showcase');
 solid(-7.2,-.8,1.9,3.45,0,3.5,'left gallery shelf');
 solid(-3.75,-1.23,1.7,1.25,0,3.25,'left candy display');
 solid(5.0,-1.5,2.3,1.5,0,2.35,'right candy display');
 solid(0,-3.90,5.4,1.15,0,2.15,'fusion station counter');
 solid(0,-5.06,5.6,.75,0,4.4,'fusion station back');
 // Roof proxies keep the collision model usable when approaching by air.
 solid(0,.0,18,12.1,8.65,9.05,'main roof');
 solid(0,.15,10,7.5,9.05,11.05,'roof dome');
 const mapX=X+1.1575*S,mapZ=Z;
 const layout={name:'xCandy Armory',x:X,z:Z,mapX,mapZ,w:18.415*S,d:21.2*S,scale:S,y:Y,spawn:{x:X+11.35*S,z:Z,y:0,yaw:-Math.PI/2},street:{x:(X+10.365*S-4.5)/2,z:Z,w:-4.5-(X+10.365*S)+.45,d:4.2},boxes:collision};
 function inside(x,z){const p=local(x,z);return Math.abs(p.x)<8.35&&p.z>-5.65&&p.z<5.95;}
 function near(x,z,r=18){return Math.hypot(x-X,z-Z)<=r;}
 const api={layout,point,local,inside,near};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
 root.XCandyArmory=api;
 root.XCandyArmory.create=function(B,scene){
  const master=new B.TransformNode('xCandy Armory site',scene);
  const fallback=new B.TransformNode('Armory distant landmark',scene);fallback.parent=master;
  const imported=new B.TransformNode('Armory full gallery',scene);imported.parent=master;imported.position.set(X,Y,Z);imported.rotation.y=Math.PI/2;imported.scaling.setAll(S);imported.setEnabled(false);
  let enabled=false,islandMode=false,close=false,loaded=false,loading=false,failed=false,lastSync="";
  const mat=(name,color)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.15,.15,.15);return m;};
  const rose=mat('Armory distant rose','#d988ba'),cream=mat('Armory distant cream','#fff0d6'),teal=mat('Armory distant teal','#66c5d0'),gold=mat('Armory distant gold','#ddba75'),navy=mat('Armory distant navy','#443455');
  function box(name,x,y,z,w,h,d,m){const a=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);a.parent=fallback;a.position.set(x,y,z);a.material=m;a.isPickable=false;return a;}
  function bProxy(b,m){box('Armory fallback '+b.name,b.x,(b.bottom+b.top)/2,b.z,b.w,b.top-b.bottom,b.d,m);}
  box('Armory forecourt',X+.45*S,.012,Z,17.0*S,.024,21.2*S,cream);
  for(const b of exterior)bProxy(b,rose);
  const roof=collision.find(b=>b.name==='main roof');bProxy(roof,cream);
  const dome=B.MeshBuilder.CreateSphere('Armory fallback dome',{diameter:1,segments:12},scene);dome.parent=fallback;dome.position.set(X,8.87*S+Y,Z);dome.scaling.set(8*S,4.67*S,10*S);dome.material=teal;dome.isPickable=false;
  box('Armory sign backing',X+7.93*S,6.47*S+Y,Z,.347*S,1.533*S,8.267*S,navy);
  for(const k of [-1,1]){const bar=box('Armory X',X+8.147*S,6.47*S+Y,Z,.107*S,1.4*S,.24*S,gold);bar.rotation.x=k*Math.PI/4;}
  function sync(){const state=[enabled,close,loaded].join("/");if(state===lastSync)return;lastSync=state;master.setEnabled(enabled);imported.setEnabled(enabled&&close&&loaded);fallback.setEnabled(enabled&&(!close||!loaded));}
  async function load(){if(loaded||loading||failed)return;loading=true;try{
    const result=await B.SceneLoader.ImportMeshAsync('', './','xcandy-armory-v28.glb',scene);
    const all=[...new Set([...result.meshes,...(result.transformNodes||[])])];for(const n of all)if(!n.parent)n.parent=imported;
    const actual=result.meshes.filter(m=>m.getTotalVertices()>0);if(!actual.length)throw Error('Empty armory model');
    // Raise only the lower outdoor slabs to meet the existing city terrain.
    const site=all.find(n=>n.name==='Site_Base_and_Forecourt'),street=all.find(n=>n.name==='Street_Approach');
    if(site)site.position.y+=.115;if(street)street.position.y+=.285;
    for(const m of actual){m.isPickable=false;m.receiveShadows=true;}
    loaded=true;
  }catch(e){failed=true;console.warn('Armory GLB unavailable; low-detail city landmark retained.',e);}finally{loading=false;sync();}}
  function update(p){if(!enabled)return;close=!islandMode||near(p.x,p.z,110);if(close)load();sync();}
  function setEnabled(on,island=false){enabled=!!on;islandMode=!!island;close=enabled&&!islandMode;if(close)load();sync();}
  sync();return {setEnabled,update,loaded:()=>loaded,status:()=>failed?'fallback':loaded?'ready':loading?'loading':'waiting',layout};
 };
})(globalThis);
