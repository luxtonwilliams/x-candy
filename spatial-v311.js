/* Bounds-aware, cached neighborhood query. Includes long walls crossing cells. */
(function(root){'use strict';
 function create(boxes,cell=16,range=28){
  const grid=new Map(),key=(x,z)=>x+','+z;
  for(const box of boxes){const x0=Math.floor((box.x-box.w/2)/cell),x1=Math.floor((box.x+box.w/2)/cell),z0=Math.floor((box.z-box.d/2)/cell),z1=Math.floor((box.z+box.d/2)/cell);for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){const k=key(ix,iz);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(box);}}
  // A 2m cache bucket with padded query bounds means no collision can disappear while crossing a cell.
  let last='',result=[];const cacheCell=2,cache=new Map(),cacheLimit=80;
  function query(p){const qx=Math.floor(p.x/cacheCell),qz=Math.floor(p.z/cacheCell),k=key(qx,qz);if(k===last)return result;last=k;if(cache.has(k)){result=cache.get(k);cache.delete(k);cache.set(k,result);return result;}
   const x=(qx+.5)*cacheCell,z=(qz+.5)*cacheCell,r=range+cacheCell;
   const seen=new Set(),out=[];for(let iz=Math.floor((z-r)/cell);iz<=Math.floor((z+r)/cell);iz++)for(let ix=Math.floor((x-r)/cell);ix<=Math.floor((x+r)/cell);ix++)for(const b of grid.get(key(ix,iz))||[]){if(seen.has(b))continue;seen.add(b);if(Math.abs(x-b.x)<=r+b.w/2&&Math.abs(z-b.z)<=r+b.d/2)out.push(b);}result=out;cache.set(k,result);if(cache.size>cacheLimit)cache.delete(cache.keys().next().value);return result;
  }
  return{query};
 }
 const api={create};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandySpatial=api;
})(globalThis);
