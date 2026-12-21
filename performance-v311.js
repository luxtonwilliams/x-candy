/* X Candy V3.0.1: rendering-only performance controller; no simulation changes. */
(function(root){'use strict';
 const presets=[
  {id:'eco',label:'Eco',scale:1.85,shadows:false,waterNormals:false,detail:58,architecture:42,proxyDistance:340,plant:30,mist:55,animateHz:20,lab:54,lamps:37,campus:77},
  {id:'performance',label:'Performance',scale:1.50,shadows:false,waterNormals:false,detail:78,architecture:60,proxyDistance:410,plant:42,mist:72,animateHz:24,lab:72,lamps:48,campus:100},
  {id:'balanced',label:'Balanced',scale:1.18,shadows:false,waterNormals:false,detail:104,architecture:83,proxyDistance:600,plant:50,mist:85,animateHz:30,lab:100,lamps:65,campus:135},
  {id:'quality',label:'Quality',scale:1,shadows:true,waterNormals:true,detail:130,architecture:120,proxyDistance:850,plant:70,mist:120,animateHz:60,lab:145,lamps:92,campus:155}
 ].map(Object.freeze);
 const preferences=['auto','quality','balanced','performance','eco'],key='xcandy.graphics.preference.v301';
 function create(storage){
  let preference='auto',level=2,time=0,frames=0,low=0,good=0,cooldown=0;
  try{const saved=storage?.getItem(key);if(preferences.includes(saved))preference=saved;}catch{}
  if(preference!=='auto')level=presets.findIndex(p=>p.id===preference);
  function resetSamples(){time=frames=low=good=0;}
  function set(id){if(!preferences.includes(id))return false;const changed=preference!==id;preference=id;level=id==='auto'?2:presets.findIndex(p=>p.id===id);resetSamples();cooldown=0;try{storage?.setItem(key,id);}catch{}return changed;}
  // Sample full rendered frame intervals, not the gameplay's clamped simulation delta.
  function sample(ms,eligible=true){
   if(preference!=='auto')return false;
   if(!eligible||!Number.isFinite(ms)||ms<=0||ms>500){resetSamples();return false;}
   const seconds=ms/1000;time+=seconds;frames++;cooldown=Math.max(0,cooldown-seconds);
   if(time<1.75)return false;
   const fps=frames/time,window=time;time=frames=0;
   low=fps<52?low+window:0;good=fps>=58.5?good+window:0;
   if(low>=3.5&&level>0){level--;resetSamples();cooldown=24;return true;}
   if(good>=20&&cooldown===0&&level<presets.length-1){level++;resetSamples();cooldown=18;return true;}
   return false;
  }
  return{set,sample,resetSamples,cycle:()=>set(preferences[(preferences.indexOf(preference)+1)%preferences.length]),preset:()=>presets[level],preference:()=>preference,label:()=>preference==='auto'?'Auto · '+presets[level].label:presets[level].label};
 }
 const api={create,presets,preferences};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyPerformance=api;
})(globalThis);
