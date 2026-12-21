/* X Candy V3.1 collectible chest: stationary hollow box, true rear pivot,
   moving arched lid, interlocking hinge plates and clasp. No external models. */
(function(root){'use strict';
 const ANGLE=1.83,DURATION=.65;
 const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
 function create(B,scene){
  const C=B.Color3;
  function mat(n,col,s=.20,em=0){const m=new B.StandardMaterial(n,scene);m.diffuseColor=C.FromHexString(col);m.specularColor=new C(s,s,s);if(em)m.emissiveColor=m.diffuseColor.scale(em);return m;}
  const shell=mat('raspberry lacquer','#d95a92',.26),lidColor=mat('rose frosting','#ef83b0',.26),lining=mat('chest cocoa lining','#563b52',.12),trim=mat('vanilla edging','#f8e1b6',.18),metal=mat('caramel hinge metal','#eeb75e',.52),dark=mat('clasp backing','#794e40',.30),mint=mat('mint enamel','#78e3d4',.25,.12);
  lidColor.backFaceCulling=false;
  function make(q){
   const base=new B.TransformNode('candy chest at '+q.x+','+q.z,scene),hinge=new B.TransformNode('actual chest hinge pivot',scene);base.position.set(q.x,q.y+.008,q.z);hinge.parent=base;hinge.position.set(0,.505,.351);const stationary=[],moving=[];
   function shape(mesh,parent,x,y,z,material,list){mesh.parent=parent;mesh.position.set(x,y,z);mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=true;list.push(mesh);return mesh;}
   function block(name,parent,x,y,z,w,h,d,material,list){return shape(B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),parent,x,y,z,material,list);}
   const b=(n,x,y,z,w,h,d,m)=>block(n,base,x,y,z,w,h,d,m,stationary),l=(n,x,y,z,w,h,d,m)=>block(n,hinge,x,y,z,w,h,d,m,moving);
   // Floor, four walls, rim and lining form a genuinely hollow container.
   b('chest rounded-color plinth',0,.060,0,.95,.12,.69,trim);
   b('chest inner bottom',0,.123,0,.83,.065,.59,lining);
   for(const k of [-1,1]){b('chest end wall',k*.438,.29,0,.09,.44,.69,shell);b('chest front and rear panel',0,.29,k*.311,.88,.44,.083,shell);b('chest end upper rim',k*.44,.49,0,.115,.065,.71,trim);b('chest long upper rim',0,.49,k*.322,.88,.065,.10,trim);
    b('chest front inset band',k*.32,.285,-.360,.075,.40,.028,trim);
    b('chest end inset band',k*.49,.29,0,.025,.38,.075,trim);
    b('chest interior dark side',k*.385,.29,0,.018,.28,.57,lining);b('chest interior dark face',0,.29,k*.266,.76,.28,.019,lining);}
   b('clasp stationary plate',0,.390,-.365,.19,.19,.045,dark);
   b('clasp receiver',0,.397,-.396,.105,.07,.06,metal);
   // Arched top uses a smooth extruded cross-section, not a second floating box.
   const pos=[],idx=[],uv=[],n=[];
   const depth=.704,w=.94,steps=12,curve=v=>.044+.165*Math.sin(Math.PI*v);
   for(let i=0;i<=steps;i++){const v=i/steps,zz=-depth*v,yy=curve(v);pos.push(-w/2,yy,zz,w/2,yy,zz);uv.push(0,v,1,v);if(i){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}}
   // The visible end caps share the same curve and a closed underside.
   for(const k of [-1,1]){const a=pos.length/3;pos.push(k*w/2,.025,0);uv.push(0,0);for(let i=0;i<=steps;i++){const v=i/steps;pos.push(k*w/2,curve(v),-depth*v);uv.push(v,curve(v)/.22);if(i)idx.push(a,a+i+(k>0?1:0),a+i+(k>0?0:1));}const tail=pos.length/3;pos.push(k*w/2,.025,-depth);uv.push(1,0);idx.push(a,a+steps+1,tail);}
   B.VertexData.ComputeNormals(pos,idx,n);const data=new B.VertexData();Object.assign(data,{positions:pos,indices:idx,normals:n,uvs:uv});const crown=new B.Mesh('smooth curved chest lid',scene);data.applyToMesh(crown);shape(crown,hinge,0,0,0,lidColor,moving);
   // Underside remains visible when lid is open.
   l('lid underside lining',0,.028,-depth/2,.906,.045,depth-.035,lining);
   for(const k of [-1,1]){l('lid edge binding',k*.445,.042,-depth/2,.065,.075,depth+.012,trim);for(let i=0;i<steps;i++){const v=(i+.5)/steps,z=-depth*v,y=curve(v),slope=(curve((i+1)/steps)-curve(i/steps))/(-depth/steps);const strip=l('curved vanilla lid band',k*.31,y+.015,z,.083,.031,Math.hypot(depth/steps,curve((i+1)/steps)-curve(i/steps))+.008,trim);strip.rotation.x=-Math.atan(slope);}}
   l('lid front piping',0,.048,-depth,.95,.070,.06,trim);
   l('moving latch face',0,-.035,-depth-.021,.165,.19,.07,metal);
   l('mint clasp jewel',0,-.025,-depth-.066,.088,.075,.028,mint);
   // Actual fixed barrels sit on the pivot line; matching upper plates rotate with lid.
   for(const k of [-1,1]){
    b('lower hinge leaf',k*.30,.414,.356,.155,.145,.035,metal);
    const barrel=shape(B.MeshBuilder.CreateCylinder('hinge barrel',{height:.21,diameter:.084,tessellation:10},scene),base,k*.30,.505,.351,metal,stationary);barrel.rotation.z=Math.PI/2;
    l('upper hinge leaf',k*.30,.041,-.079,.155,.037,.156,metal);
    const pin=shape(B.MeshBuilder.CreateCylinder('hinge pin end',{height:.235,diameter:.038,tessellation:8},scene),base,k*.30,.505,.351,dark,stationary);pin.rotation.z=Math.PI/2;
   }
   // Batch parts by material and parent while preserving the rear hinge transform.
   function batch(list,parent){if(!B.Mesh.MergeMeshes)return;const by=new Map();for(const m of list){if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(m);}
    for(const a of by.values()){if(a.length<2)continue;try{
     // Merge in parent-local coordinates: temporarily detach all meshes. Restore their
     // original local placement on the merged mesh and restore parents on a failed merge.
     for(const m of a){m.parent=null;m.computeWorldMatrix?.(true);}
     const merged=B.Mesh.MergeMeshes(a,true,true,undefined,false,false);
     if(merged){merged.parent=parent;merged.isPickable=false;merged.receiveShadows=true;}else for(const m of a)m.parent=parent;
    }catch(e){for(const m of a)if(!m.isDisposed?.())m.parent=parent;}}
   }
   batch(stationary,base);batch(moving,hinge);
   base.setEnabled(false);
   return {root:base,hinge,setOpen:t=>{hinge.rotation.x=ANGLE*ease(t);},setEnabled:on=>base.setEnabled(on),dispose:()=>base.dispose()};
  }
  return {make};
 }
 const api={ANGLE,DURATION,ease,create};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyChestArt=api;
})(globalThis);
