/* X Candy V0.6 — Sugar City, an isolated district using original movement physics. */
(function(root){'use strict';
const streets=[{x:0,z:0,w:9,d:60},{x:-17.25,z:5,w:25.5,d:7},{x:17.25,z:5,w:25.5,d:7}];
const shops=[{x:-19,z:-5,w:9,d:8,name:'GUMMY MART',color:'#65cba6'},{x:19,z:-5,w:9,d:8,name:'FIZZ CAFE',color:'#59bce0'},{x:-19,z:17,w:9,d:8,name:'CHOCO BAKERY',color:'#b78262'},{x:19,z:17,w:9,d:8,name:'X CANDY LAB',color:'#a77be0'}];
const boxes=[],sol=(x,z,w,d,bottom,top)=>{const b={x,z,w,d,bottom,top};boxes.push(b);return b;};
const plans=shops.map(s=>{const {x,z,w,d}=s,t=.35,h=3.3,door=2.5,front=(w-door)/2,sideX=x+w/2+t/2;const parts=[sol(x-w/2+t/2,z,t,d,0,h),sol(x+w/2-t/2,z,t,d,0,h),sol(x,z+d/2-t/2,w-2*t,t,0,h),sol(x-(door+front)/2,z-d/2+t/2,front,t,0,h),sol(x+(door+front)/2,z-d/2+t/2,front,t,0,h),sol(x,z-d/2+t/2,door,t,2.45,h),sol(x,z,w,d,h,h+.25)];
 // Four broad, jumpable exterior steps; roof reached by the final jump.
 const stairX=x<0?x+w/2+1.05:x-w/2-1.05;
 const steps=Array.from({length:4},(_,i)=>sol(stairX,z+d/2-1-i*2,1.65,1.7,0,.7*(i+1)));
 return {...s,parts,steps};});
const fountain=sol(0,24,4,3,0,.65);const trees=[[-8,-23],[8,-23],[-8,24],[8,24]].map(([x,z])=>sol(x,z,.62,.62,0,2.5));
const layout={streets,shops,plans,boxes,fountain,trees};if(typeof module!=='undefined'&&module.exports){module.exports=layout;return;}
root.XCandyCity=function(B,scene){const C=B.Color3,all=[],casters=[];const mats={};
 function mat(hex,glow=false){const key=hex+glow;if(mats[key])return mats[key];const m=new B.StandardMaterial('city '+key,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(.07,.07,.07);if(glow)m.emissiveColor=m.diffuseColor.scale(.45);return mats[key]=m;}
 const cream=mat('#fff1dc'),mint=mat('#83c9aa'),road=mat('#e9c4b3'),icing=mat('#fffaff'),dark=mat('#65517b'),glass=mat('#75d4e9'),pink=mat('#ee85b5'),gold=mat('#f9ce75');
 function put(m,x,y,z,material,cast=false){m.position.set(x,y,z);m.material=material;m.isPickable=false;m.receiveShadows=true;all.push(m);if(cast)casters.push(m);return m;}
 function box(name,x,y,z,w,h,d,m,cast=false){return put(B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),x,y,z,m,cast);}
 function volume(name,b,m){return box(name,b.x,(b.bottom+b.top)/2,b.z,b.w,b.top-b.bottom,b.d,m,true);}
 function ground(name,x,z,w,d,m,y=.013){return box(name,x,y,z,w,.024,d,m);}
 put(B.MeshBuilder.CreateGround('city ground',{width:60,height:60},scene),0,0,0,mint);
 for(const s of streets)ground('wafer avenue',s.x,s.z,s.w,s.d,road);
 for(let z=-26;z<=27;z+=4){if(Math.abs(z-5)<5)continue;ground('avenue stripe',0,z,.15,1.8,cream,.029);}
 for(let x=-27;x<=27;x+=4){if(Math.abs(x)<6)continue;ground('cross street stripe',x,5,1.8,.15,cream,.029);}
 for(const x of [-5.6,5.6])ground('sidewalk',x,0,2,60,cream,.031);
 for(const x of [-18.3,18.3])for(const z of [0.6,9.4])ground('cross sidewalk',x,z,23.4,1.5,cream,.031);
 for(const s of plans){const color=mat(s.color),{x,z,w,d}=s;
  ground('shop floor',x,z,w-.7,d-.7,cream,.015);
  s.parts.forEach((b,i)=>volume('shop '+s.name,b,i===6?icing:color));
  s.steps.forEach((b,i)=>volume('roof step '+i,b,i%2?cream:color));
  // Front doorway remains open; windows and awnings are shallow decorative panels.
  for(const k of [-1,1]){box('shop window',x+k*3,1.55,z-d/2-.025,1.65,1.15,.04,glass);box('window sill',x+k*3,.94,z-d/2-.10,1.85,.12,.19,icing);}
  box('shop fascia',x,2.92,z-d/2-.075,w-.4,.54,.13,dark);
  const tex=new B.DynamicTexture('shop sign '+s.name,{width:512,height:128},scene,true);const ctx=tex.getContext();ctx.fillStyle='#49345f';ctx.fillRect(0,0,512,128);ctx.font='bold 52px sans-serif';ctx.fillStyle='#fff1dc';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s.name,256,64,490);tex.update();const signMat=new B.StandardMaterial('shop sign material '+s.name,scene);signMat.diffuseTexture=tex;signMat.emissiveTexture=tex;signMat.specularColor=new C(0,0,0);signMat.backFaceCulling=false;
  put(B.MeshBuilder.CreatePlane('shop sign',{width:w-.65,height:.48},scene),x,2.92,z-d/2-.15,signMat);
  for(let i=0;i<9;i++)box('striped awning',x+(i-4)*.91,2.38,z-d/2-.55,.9,.16,1, i%2?icing:color);
  // Non-solid wall-mounted interior candy displays, leaving floor and doorway clear.
  for(const k of [-1,1]){box('wall display',x+k*2.6,1.2,z+d/2-.40,1.6,.38,.11,dark);for(let j=0;j<3;j++)box('candy display',x+k*2.6+(j-1)*.42,1.52,z+d/2-.39,.29,.30,.12,[pink,gold,glass][j]);}
 }
 volume('plaza fountain',fountain,dark);box('fountain surface',0,.66,24,3.7,.025,2.7,glass);put(B.MeshBuilder.CreatePolyhedron('plaza sugar crystal',{type:1,size:.75},scene),0,1.6,24,mat('#56e6f4',true),true);
 for(const t of trees){put(B.MeshBuilder.CreateCylinder('city candy trunk',{height:2.5,diameter:.62,tessellation:10},scene),t.x,1.25,t.z,cream,true);put(B.MeshBuilder.CreateSphere('city gummy crown',{diameter:2.6,segments:8},scene),t.x,3.15,t.z,pink,true);}
 // Decorative distant skyline, outside the walkable district.
 for(let i=0;i<10;i++){const a=i*Math.PI/5;const h=5+(i%3)*2;put(B.MeshBuilder.CreateCylinder('city distant candy mountain',{height:h,diameterBottom:9,diameterTop:0,tessellation:5},scene),Math.cos(a)*38,h/2-1,Math.sin(a)*38,[pink,gold,glass][i%3]);}
 function setEnabled(on){for(const m of all)m.setEnabled(on);}
 setEnabled(false);return{boxes:boxes.map(b=>({...b})),layout,casters,setEnabled};
};})(globalThis);
