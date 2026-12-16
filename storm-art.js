/* X Candy: visual-only Sugarstorm presentation. No match-rule changes. */
(function(root){'use strict';
const TAU=Math.PI*2;
function phase(t){const next=[15,55,95,135,165,185].find(x=>x>t);return {name:t<55?'EARLY GAME':t<95?'MID GAME':t<135?'LATE GAME':'FINAL ZONE',label:t<15?'STORM EYE SHRINKS IN':next?'NEXT STORM PHASE IN':'FINAL STORM',seconds:next?Math.max(0,Math.ceil(next-t)):0};}
function clock(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
if(typeof module!=='undefined'&&module.exports){module.exports={phase,clock};return;}
root.XCandyStormArt=function(B,scene){
 const mat=new B.StandardMaterial('Sugarstorm animated cloud material',scene);mat.disableLighting=true;mat.backFaceCulling=false;mat.disableDepthWrite=true;mat.specularColor=new B.Color3(0,0,0);mat.emissiveColor=new B.Color3(.35,.35,.35);mat.diffuseColor=new B.Color3(1,1,1);
 const tex=new B.DynamicTexture('Sugarstorm seamless cloud texture',{width:512,height:256},scene,false);const ctx=tex.getContext();const w=512,h=256,im=ctx.createImageData(w,h),pix=im.data;const clamp=(x)=>Math.max(0,Math.min(1,x));
 // Tileable cloud swirls in longitude, with soft top and luminous lower edge.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w*TAU,v=y/(h-1),theta=u*5+v*8+1.4*Math.sin(u*3-v*8);const swirl=Math.sin(theta+1.5*Math.sin(u*8+v*13));const detail=.5+.5*Math.sin(u*17-v*19+1.1*Math.cos(u*9+v*14));const cloud=clamp(.46+.25*swirl+.13*detail+.13*Math.sin(u*2+v*9));const rim=Math.exp(-Math.pow((v-.89)/.044,2)),top=Math.exp(-Math.pow((v-.18)/.07,2))*.55;const bolt=Math.pow(Math.max(0,Math.sin(u*7+v*22+1.4*Math.sin(v*24))),42)*Math.pow(Math.max(0,Math.sin(u*3+v*6)),6)*.85;const light=clamp(cloud*.65+rim*.85+top+bolt);const k=(y*w+x)*4;pix[k]=Math.round(65+190*light);pix[k+1]=Math.round(17+130*light*light);pix[k+2]=Math.round(157+98*light);pix[k+3]=Math.round(255*clamp((.29+cloud*.52+rim*.3+bolt)*Math.min(1,v*12,(1-v)*19)));}
 ctx.putImageData(im,0,0);
 // Tiny sprinkle streaks in the same texture: no per-particle scene meshes.
 for(let i=0;i<72;i++){const x=(i*137+21)%w,y=44+(i*73)%178;ctx.save();ctx.translate(x,y);ctx.rotate(-.6);ctx.fillStyle=i%3===0?'rgba(102,239,255,.65)':'rgba(255,176,237,.65)';ctx.fillRect(-1,-3,2,6);ctx.restore();}tex.update();tex.hasAlpha=true;tex.wrapU=B.Texture.WRAP_ADDRESSMODE;tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;tex.uScale=4;mat.diffuseTexture=tex;mat.emissiveTexture=tex;mat.useAlphaFromDiffuseTexture=true;mat.alpha=.92;
 // A single open cylinder, centered on the exact existing safe-zone circle.
 const wall=B.MeshBuilder.CreateCylinder('Sugarstorm cloud wall',{height:1,diameter:2,tessellation:128,cap:B.Mesh.NO_CAP,sideOrientation:B.Mesh.DOUBLESIDE},scene);wall.material=mat;wall.isPickable=false;wall.alwaysSelectAsActiveMesh=true;wall.setEnabled(false);
 const edgeMat=new B.StandardMaterial('Sugarstorm luminous base',scene);edgeMat.disableLighting=true;edgeMat.emissiveColor=B.Color3.FromHexString('#ff6bfc');edgeMat.alpha=.65;edgeMat.backFaceCulling=false;edgeMat.disableDepthWrite=true;
 const edge=B.MeshBuilder.CreateCylinder('Sugarstorm lower rim',{height:1,diameter:2,tessellation:128,cap:B.Mesh.NO_CAP,sideOrientation:B.Mesh.DOUBLESIDE},scene);edge.material=edgeMat;edge.isPickable=false;edge.setEnabled(false);
 let elapsed=0,saved=null,inside=false;
 const fogEl=()=>document.getElementById('stormAtmosphere'), hudEl=()=>document.getElementById('stormPhase');
 function resetFog(){if(saved){scene.fogStart=saved.start;scene.fogEnd=saved.end;scene.fogColor=saved.color;saved=null;}inside=false;const el=fogEl();if(el)el.hidden=true;}
 function stop(){wall.setEnabled(false);edge.setEnabled(false);resetFog();const el=hudEl();if(el)el.hidden=true;elapsed=0;}
 function update(c,t,dt,opts={}){if(!c||opts.done){stop();return;}elapsed+=Math.max(0,Math.min(.25,dt));const r=Math.max(.3,c.r),height=86;wall.setEnabled(c.r>0);wall.position.set(c.x,22,c.z);wall.scaling.set(r,height,r);edge.setEnabled(c.r>0);edge.position.set(c.x,-.15,c.z);edge.scaling.set(r,1.4,r);tex.uOffset=(elapsed*.035)%1;mat.alpha=.87+.035*Math.sin(elapsed*1.4);edgeMat.alpha=.62+.08*Math.sin(elapsed*1.8);
 const outside=!!opts.outside&&!opts.arriving;
 if(outside!==inside){if(outside){saved={start:scene.fogStart,end:scene.fogEnd,color:scene.fogColor};scene.fogStart=8;scene.fogEnd=95;scene.fogColor=B.Color3.FromHexString('#713bb0');inside=true;const el=fogEl();if(el)el.hidden=false;}else resetFog();}
 const el=hudEl();if(el){el.hidden=!!opts.arriving;const q=phase(t);el.querySelector('b').textContent=q.name;el.querySelector('span').textContent=q.label;el.querySelector('strong').textContent=q.label==='FINAL STORM'?'—':clock(q.seconds);}
 }
 return{update,stop};
};
})(globalThis);
