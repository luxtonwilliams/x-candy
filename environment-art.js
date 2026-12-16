/* V1.0.8: lightweight decorative candy scenery. No collision or gameplay state. */
(function(root){'use strict';
 root.XCandyEnvironment={
 crown({sphere,cylinder,tube,mat},x,y,z,h,kind,i,scale=1){
 const s=scale,top=y+h, wood=mat('#87452f'),cream=mat('#fff2e2'),pink=mat('#f553b7'),deep=mat('#c42e83');
 const orb=(n,xx,yy,zz,d,c,a=1,b=1,k=1)=>{const m=sphere(n,xx,yy,zz,d*s,c);m.scaling.set(a,b,k);return m;};
 if(kind==='lollipop'){
  const radius=1.35*s;const disk=cylinder('swirl candy disk',x,top,z,.42*s,2*radius,2*radius,pink,20);disk.rotation.x=Math.PI/2;
  for(const side of [-1,1]){const points=[];for(let j=0;j<=40;j++){const a=j/40*Math.PI*4.5,r=radius*(.06+.87*j/40);points.push([x+Math.cos(a)*r,top+Math.sin(a)*r,z+side*.235*s]);}tube('candy spiral',points,.085*s,cream);}
  return;
 }
 const palettes={cotton:['#e645a3','#f779c4','#ff9fd8'],gumdrop:['#ba48eb','#31b9e8','#fa4bab'],choco:['#8c4329','#b86238','#dd925a'],jelly:['#79bf18','#addd24','#dcf467'],sprinkle:['#f9c6e5','#fff1ec','#f58bc3']};
 const p=(palettes[kind]||palettes.cotton).map(mat);
 for(let j=0;j<3;j++){const a=j*2.094+i*.37;const b=cylinder('candy tree branch',x+Math.cos(a)*.31*s,top-.62*s,z+Math.sin(a)*.31*s,1.4*s,.34*s,.2*s,wood,7);b.rotation.x=Math.sin(a)*.48;b.rotation.z=-Math.cos(a)*.48;}
 const count=kind==='jelly'?5:6;
 for(let j=0;j<count;j++){const a=j*Math.PI*2/count+i*.27;orb('layered '+kind+' candy crown',x+Math.cos(a)*.83*s,top+(.1+.13*Math.sin(j*2))*s,z+Math.sin(a)*.83*s,1.74,p[j%3],1.02,kind==='jelly'?1.14:.91,1.03);}
 orb('candy crown center',x,top+.74*s,z,2.05,p[1],1.02,.85,1.03);
 if(kind==='sprinkle'||kind==='choco'){for(let j=0;j<7;j++){const a=j*2.4;const m=orb('crown sprinkle detail',x+Math.cos(a)*1.02*s,top+(.9+.16*Math.sin(j))*s,z+Math.sin(a)*1.02*s,.16,mat(['#ffd84e','#42cce7','#fc50a2'][j%3]),.62,2.1,.62);m.rotation.z=a;}}
 },
 prop({sphere,cylinder,mat},x,y,z,i){const c=['#f14ba9','#44c9ec','#ffd35b','#a576e9'];const orb=(n,xx,yy,zz,d,m,a=1,b=1,k=1)=>{const s=sphere(n,xx,yy,zz,d,mat(m));s.scaling.set(a,b,k);return s;};
 if(i%4===0){orb('candy bush',x,y+.25,z,.85,'#72ad37',1.2,.7,1);for(let j=0;j<4;j++){const a=j*1.57;orb('bush candy detail',x+Math.cos(a)*.32,y+.43,z+Math.sin(a)*.32,.16,c[j]);}}
 else if(i%4===1){for(let j=0;j<3;j++){const m=cylinder('sugar crystal detail',x+(j-1)*.19,y+.28+j*.08,z,.56+j*.16,.27,.06,mat(c[(j+1)%4]),5);m.rotation.z=(j-1)*.23;}}
 else if(i%4===2){cylinder('mushroom stem detail',x,y+.2,z,.4,.15,.11,mat('#fff0d6'),7);orb('candy mushroom detail',x,y+.42,z,.63,c[i%4],1,.47,1);for(let j=0;j<3;j++){const a=j*2.1;orb('mushroom sugar dot',x+Math.cos(a)*.19,y+.53,z+Math.sin(a)*.19,.09,'#fff5eb',1,.4,1);}}
 else {cylinder('flower stem detail',x,y+.22,z,.44,.07,.05,mat('#58933f'),6);for(let j=0;j<5;j++){const a=j*1.257;orb('swirl flower detail',x+Math.cos(a)*.15,y+.47+Math.sin(a)*.15,z,.22,c[i%4],1,1,.55);}orb('flower center detail',x,y+.47,z-.08,.16,'#ffd649');}
 },
 hill(B,scene,name,x,z,h,r,material){const pos=[],idx=[],norm=[],n=18,steps=6;for(let j=0;j<=steps;j++){const t=j/steps;for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,rr=r*t*(1+.12*Math.sin(a*3)+.07*Math.cos(a*5));const yy=-.7+h*Math.pow(1-t,1.5)*(1+.14*t*Math.sin(a*4));pos.push(x+Math.cos(a)*rr,yy,z+Math.sin(a)*rr);}}for(let j=0;j<steps;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1);}B.VertexData.ComputeNormals(pos,idx,norm);let sum=0;for(let k=1;k<norm.length;k+=3)sum+=norm[k];if(sum<0)for(let k=0;k<norm.length;k++)norm[k]*=-1;const m=new B.Mesh(name,scene),d=new B.VertexData();Object.assign(d,{positions:pos,indices:idx,normals:norm});d.applyToMesh(m);m.material=material;m.isPickable=false;return m;}
 };
})(globalThis);
