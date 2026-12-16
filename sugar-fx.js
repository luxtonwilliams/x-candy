/* Purely decorative sugar sparkles. No collisions, game state, or scoring. */
(function(root){'use strict';
root.XCandySugarFX=function(B,scene){
 const palette=['#ff8bcf','#fff0c4','#6ee8ff','#bd91ff'].map((hex,i)=>{const m=new B.StandardMaterial('sugar sparkle '+i,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.emissiveColor=m.diffuseColor.scale(.65);m.disableLighting=true;return m;});
 const pool=[],limit=64;let cursor=0;
 function acquire(){if(pool.length<limit){const m=B.MeshBuilder.CreateSphere('sugar sparkle',{diameter:.15,segments:4},scene);m.isPickable=false;m.setEnabled(false);const p={m,age:0,duration:0};pool.push(p);return p;}return pool[cursor++%limit];}
 function burst(x,y,z,kind='teleport'){if(![x,y,z].every(Number.isFinite))return;const teleport=kind==='teleport',count=teleport?12:6;
 for(let i=0;i<count;i++){const p=acquire(),a=i*2.39996323;p.x=x;p.y=y+(teleport?1.0:1.25);p.z=z;p.dx=Math.cos(a)*(teleport?1.1:.45);p.dz=Math.sin(a)*(teleport?1.1:.45);p.age=0;p.duration=teleport?1.05:.38;p.m.material=palette[i%palette.length];p.m.position.set(p.x,p.y,p.z);p.m.scaling.setAll(teleport?1.3:.8);p.m.setEnabled(true);}}
 function update(dt){dt=Math.max(0,Math.min(.1,dt||0));for(const p of pool){if(!p.duration)continue;p.age+=dt;const t=p.age/p.duration;if(t>=1){p.duration=0;p.m.setEnabled(false);continue;}p.m.position.set(p.x+p.dx*t,p.y+1.15*Math.sin(t*Math.PI/2),p.z+p.dz*t);p.m.scaling.setAll(Math.max(.001,(1-t)*1.25));}}
 function clear(){for(const p of pool){p.duration=0;p.m.setEnabled(false);}}
 return {burst,update,clear};
};
})(globalThis);
