/* Original X Candy V3.1.1: world-scaled materials and inexpensive beveled architectural details. */
(function(root){'use strict';
 function create(B,scene){
  const C=B.Color3,mats=new Map(),textures=new Map(),signs=new Map();
  const scales={wall:2.5,upper:2.5,stone:2.1,roof:2.6,wood:1.4,floor:2.25};
  const textureType={wall:'plaster',upper:'plaster',stone:'stone',roof:'shingle',wood:'wood',floor:'floor'};
  function texture(type){
   if(textures.has(type))return textures.get(type);
   const n=192,t=new B.DynamicTexture('architecture '+type,{width:n,height:n},scene,true),c=t.getContext(),im=c.createImageData(n,n);
   // Seamless hand-authored surface patterns, multiplied by the district's local palette.
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,noise=Math.sin(x*2.17+y*3.51)*Math.cos(x*1.37-y*2.17),grain=Math.sin(2*Math.PI*(u*7+Math.sin(v*Math.PI*6)*.35));let k=240+noise*4;
    if(type==='plaster')k=243+noise*3+4*Math.sin(Math.PI*2*(u*3+v*5))*Math.cos(Math.PI*2*v*3);
    if(type==='stone'||type==='shingle'){
     const rows=type==='stone'?4:6,row=Math.floor(v*rows),f=v*rows-row,cols=type==='stone'?3:5,g=(u*cols+(row%2)*.5)%1;
     const gap=type==='stone'?.025:.035;
     if(f<gap||g<gap)k=185;else{k=type==='stone'?234:226;k+=Math.min(f*6,1)*8+Math.sin(row*4.3+Math.floor(u*cols+(row%2)*.5)*2.8)*7+noise*3;if(f>1-gap*2)k-=12;}
    }
    if(type==='wood'||type==='floor'){const lanes=type==='floor'?7:3,a=(v*lanes)%1,row=Math.floor(v*lanes),b=(u*2+row*.5)%1;k=235+grain*4+noise*2+(row%3)*4;if(a<.024||type==='floor'&&b<.012)k=179;}
    k=Math.max(0,Math.min(255,k));const i=(y*n+x)*4;im.data[i]=k;im.data[i+1]=Math.max(0,k-(type==='wood'||type==='floor'?4:0));im.data[i+2]=Math.max(0,k-(type==='wood'||type==='floor'?8:0));im.data[i+3]=255;
   }
   c.putImageData(im,0,0);t.update();t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;textures.set(type,t);return t;
  }
  function material(role,color,proxy=false){
   const type=!proxy?textureType[role]:null,key=role+'|'+color+'|'+(proxy?'proxy':'full');
   if(mats.has(key))return mats.get(key);
   const m=new B.StandardMaterial('building '+key,scene);m.diffuseColor=C.FromHexString(color);m.specularColor=new C(.07,.07,.07);
   if(type)m.diffuseTexture=texture(type);
   if(role==='glass'){m.alpha=.72;m.specularColor=new C(.36,.42,.46);m.specularPower=48;m.backFaceCulling=false;}
   if(role==='lamp'){m.emissiveColor=C.FromHexString('#e1b966');m.disableLighting=true;}
   if(role==='bronze'){m.specularColor=new C(.28,.22,.13);m.specularPower=32;}
   mats.set(key,m);return m;
  }
  function sign(label){
   if(signs.has(label))return signs.get(label);
   const t=new B.DynamicTexture('facade sign '+label,{width:384,height:96},scene,true),c=t.getContext();
   c.fillStyle='#584b51';c.fillRect(0,0,384,96);c.strokeStyle='#d8c8a7';c.lineWidth=3;c.strokeRect(5,5,374,86);c.font='bold 30px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff3d9';c.fillText(label,192,50,350);t.update();
   const m=new B.StandardMaterial('facade lettering '+label,scene);m.diffuseTexture=t;m.emissiveColor=new C(.10,.09,.07);m.specularColor=new C(0,0,0);m.backFaceCulling=false;signs.set(label,m);return m;
  }
  function uv(p,n,a,scale){const x=p[0]+a.x,y=p[1]+(a.bottom+a.top)/2,z=p[2]+a.z;return Math.abs(n[1])>.7?[x/scale,z/scale]:Math.abs(n[0])>.7?[z/scale,y/scale]:[x/scale,y/scale];}
  function vertexMesh(name,pos,norm,indices,uvs){const mesh=new B.Mesh(name,scene),vd=new B.VertexData();Object.assign(vd,{positions:pos,normals:norm,indices,uvs});vd.applyToMesh(mesh);return mesh;}
  // Six rounded face patches. Beveled edges stay within the collision volume.
  function bevel(a,r,scale){
   const h=[a.w/2,(a.top-a.bottom)/2,a.d/2],radius=Math.min(r,...h.map(v=>v*.42)),inner=h.map(v=>v-radius),P=[],N=[],I=[],U=[];
   for(const [axis,u,v] of [[0,1,2],[1,2,0],[2,0,1]])for(const k of [-1,1]){
    const base=P.length/3,uu=[-h[u],-inner[u],inner[u],h[u]],vv=[-h[v],-inner[v],inner[v],h[v]];
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const q=[0,0,0];q[axis]=k*h[axis];q[u]=uu[i];q[v]=vv[j];const c=q.map((x,i)=>Math.max(-inner[i],Math.min(inner[i],x))),d=q.map((x,i)=>x-c[i]),len=Math.hypot(...d)||1,n=d.map(x=>x/len),p=c.map((x,i)=>x+n[i]*radius);P.push(...p);N.push(...n);U.push(...uv(p,n,a,scale));}
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){const a0=base+j*4+i,b=a0+1,c=a0+4,d=c+1;if(k>0)I.push(a0,c,b,b,c,d);else I.push(a0,b,c,b,d,c);}
   }return vertexMesh(a.name,P,N,I,U);
  }
  function gable(a,scale){
   const w=a.w/2,h=(a.top-a.bottom)/2,d=a.d/2,P=[],N=[],I=[],U=[];
   const pts=[[-w,-h,-d],[w,-h,-d],[0,h,-d],[-w,-h,d],[w,-h,d],[0,h,d]];
   function face(ids,normal){const base=P.length/3;for(const i of ids){const p=pts[i];P.push(...p);N.push(...normal);U.push(...uv(p,normal,a,scale));}for(let i=1;i<ids.length-1;i++)I.push(base,base+i+1,base+i);}
   const len=Math.hypot(h*2,w),x=h*2/len,y=w/len;face([0,2,1],[0,0,-1]);face([3,4,5],[0,0,1]);face([0,3,5,2],[-x,y,0]);face([1,2,5,4],[x,y,0]);face([0,1,4,3],[0,-1,0]);return vertexMesh(a.name,P,N,I,U);
  }
  function mesh(a,palette,proxy=false){
   const role=a.material,col=palette[role]||'#ddd1bb',scale=scales[role]||2.5;let m;
   if(a.shape==='sign'){m=B.MeshBuilder.CreatePlane(a.name,{width:a.w,height:a.top-a.bottom},scene);m.material=sign(a.label);}
   else{
    if(a.shape==='gable')m=gable(a,scale);
    else if(!proxy&&/pilaster|coping|fascia|window ledge|cabinet counter|cushion|chair back|sofa back|wooden railing|door surround|ceiling globe|handrail|rail cap/.test(a.name))m=bevel(a,.055,scale);
    else{m=B.MeshBuilder.CreateBox(a.name,{width:a.w,height:a.top-a.bottom,depth:a.d},scene);
     // World-scale UVs prevent little wall sections from stretching their textures.
     if(textureType[role]&&m.getVerticesData&&B.VertexBuffer){const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind);if(p&&n){const u=[];for(let i=0;i<p.length;i+=3)u.push(...uv([p[i],p[i+1],p[i+2]],[n[i],n[i+1],n[i+2]],a,scale));m.setVerticesData(B.VertexBuffer.UVKind,u);}}
    }
    m.material=material(role,col,proxy);
    // Explicit normals make the custom faces stable with Babylon's handedness.
    if(a.shape==='gable'||!proxy&&/pilaster|coping|fascia|window ledge|cabinet counter|cushion|chair back|sofa back|wooden railing|door surround|ceiling globe|handrail|rail cap/.test(a.name))m.material.backFaceCulling=false;
   }
   m.position.set(a.x,(a.bottom+a.top)/2,a.z);if(a.rotation)m.rotation.z=a.rotation;if(a.rotationX)m.rotation.x=a.rotationX;m.isPickable=false;m.receiveShadows=true;return m;
  }
  return{mesh,material};
 }
 const api={create};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyBuildingArt=api;
})(globalThis);
