/* Original candy effects; sound settings never affect gameplay. */
(function(root){'use strict';
 const clamp=(n,fallback)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;
 const bool=(v,fallback)=>typeof v==='boolean'?v:fallback;
 const key='xcandy.blasterAudio.v271';
 function create(config,storage,makeAudio){
   let saved={};try{saved=JSON.parse(storage?.getItem(key)||'{}')||{};}catch(e){}
   const s={enabled:bool(saved.enabled,true),volume:clamp(saved.volume,.65),items:{}};
   const pools=new Map();
   for(const id of config.ids){const d=config.get(id).sound,r=saved.items?.[id];s.items[id]={enabled:bool(r?.enabled,d.enabled),volume:clamp(r?.volume,d.volume)};}
   const snapshot=()=>({enabled:s.enabled,volume:s.volume,items:Object.fromEntries(config.ids.map(id=>[id,{...s.items[id]}]))});
   function save(){try{storage?.setItem(key,JSON.stringify(snapshot()));}catch(e){}}
   function volume(id){const a=s.items[id];return a&&s.enabled&&a.enabled?s.volume*a.volume:0;}
   function stop(a){try{a.pause();a.currentTime=0;}catch(e){}}
   function apply(){for(const [id,list] of pools){const v=volume(id);for(const a of list){a.volume=v;if(v===0)stop(a);}}}
   function master(patch){s.enabled=bool(patch.enabled,s.enabled);s.volume=clamp(patch.volume,s.volume);apply();save();return snapshot();}
   function item(id,patch){if(!s.items[id])return snapshot();const a=s.items[id];a.enabled=bool(patch.enabled,a.enabled);a.volume=clamp(patch.volume,a.volume);apply();save();return snapshot();}
   function preload(){for(const id of config.ids){if(pools.has(id))continue;try{const list=Array.from({length:2},()=>{const a=makeAudio(config.get(id).sound.file);a.preload='auto';a.volume=volume(id);return a;});pools.set(id,list);}catch(e){/* silent fallback */}}}
   function play(id){const v=volume(id);if(!v)return false;const list=pools.get(id);if(!list?.length)return false;
     const a=list.find(a=>a.paused||a.ended)||list[0];try{a.currentTime=0;a.volume=v;const promise=a.play();promise?.catch?.(()=>{});return true;}catch(e){return false;}}
   function halt(){for(const list of pools.values())for(const a of list)stop(a);}
   return {snapshot,volume,master,item,preload,play,halt};
 }
 const api={create,key};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyBlasterAudio=api;
})(globalThis);
