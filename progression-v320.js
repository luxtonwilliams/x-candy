/* X Candy 3.2: deterministic offline achievements and Chapter 1 Battle Pass. */
(function(root){'use strict';
const groups=[
 ['Discover','locations',[1,3,5,8,10],['First Steps','Explorer','Candy Cartographer','Island Navigator','Candy Island Legend'],'Discover {n} distinct island locations','🧭'],
 ['Movement','distance',[100,500,1000,2500,5000],['Trail Starter','Sugar Strider','Mint Mile','Candy Express','Trail Legend'],'Travel {n} m on foot','👟'],
 ['Collect','chests',[1,5,10,25,50],['Treasure Finder','Candy Scout','Chest Detective','Treasure Trail','Island Collector'],'Open {n} distinct candy chests','🎁'],
 ['Collect','candies',[1,3,5,7],['Sweet Discovery','Candy Sampler','Candy Connoisseur','Seven Sweets'],'Collect {n} different candy item types','🍬'],
 ['Training','training',[1,3,5,10],['First Finish','Practice Makes Progress','Course Champion','Training Master'],'Finish {n} training challenges','🏁'],
 ['Discover','expeditions',[1,2,5],['Expedition Complete','Island Return','Expedition Expert'],'Complete {n} island expeditions','🏝️'],
 ['Training','crystal',[1,3,5],['Crystal Starter','Crystal Enthusiast','Crystal Specialist'],'Complete {n} Crystal Rush runs','💎'],
 ['Locker','skins',[3],['Color Collector'],'Own {n} outfits','🎨']
];
const achievements=groups.flatMap(([category,metric,targets,names,desc,icon])=>targets.map((target,i)=>({id:metric+'-'+target,category,metric,target,name:names[i],description:desc.replace('{n}',target.toLocaleString('en-US')),icon,rarity:['Sugar-Dusted','Glazed','Crystalline','Royal','X-Class'][i],xp:[50,80,125,175,250][i]})));
const rewards=[
 ['coins',50],['title','Sugar Scout'],['coins',75],['skin','mint'],['coins',100],
 ['title','Mint Trailblazer'],['coins',100],['skin','pepper'],['coins',125],['title','Candy Pathfinder'],
 ['skin','choco'],['coins',150],['title','Crystal Explorer'],['coins',175],['skin','gummy'],
 ['title','Island Navigator'],['coins',200],['skin','sector'],['title','Sugarstorm Star'],['title','X Candy Legend']
].map(([kind,value],i)=>({tier:i+1,xp:(i+1)*250,kind,value}));
const titles=['Sugar Runner',...rewards.filter(r=>r.kind==='title').map(r=>r.value)];
const asNum=v=>Number.isFinite(v)&&v>=0?Math.min(v,1e9):0;
const list=(v,ok=()=>true,max=512)=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.length<=160&&ok(x)))].slice(0,max):[];
function normalize(v){
 const claimed=Array.isArray(v?.claimed)?[...new Set(v.claimed.filter(n=>Number.isInteger(n)&&n>=1&&n<=rewards.length))]:[];
 const entitled=['Sugar Runner',...rewards.filter(r=>r.kind==='title'&&claimed.includes(r.tier)).map(r=>r.value)];
 return {locations:list(v?.locations,()=>true,32),chests:list(v?.chests),candies:list(v?.candies,()=>true,32),distance:asNum(v?.distance),training:Math.floor(asNum(v?.training)),unlocked:list(v?.unlocked,id=>achievements.some(a=>a.id===id),achievements.length),claimed,title:entitled.includes(v?.title)?v.title:'Sugar Runner'};
}
function metric(c,a){const p=c.progress;switch(a.metric){case 'locations':case 'chests':case 'candies':return p[a.metric].length;case 'distance':case 'training':return p[a.metric];case 'expeditions':return c.completed;case 'crystal':return c.crystalRuns;case 'skins':return c.ownedSkins.length;default:return 0;}}
function reconcile(c){const unlocked=[],p=c.progress;for(const a of achievements){if(!p.unlocked.includes(a.id)&&metric(c,a)>=a.target){p.unlocked.push(a.id);c.xp+=a.xp;unlocked.push(a);}}return unlocked;}
function event(c,kind,value){const p=c.progress;if(['locations','chests','candies'].includes(kind)){if(typeof value!=='string'||value.length>160||p[kind].includes(value)||p[kind].length>=512)return false;p[kind].push(value);return true;}if(kind==='training'){p.training++;return true;}if(kind==='distance'&&Number.isFinite(value)&&value>0&&value<=2){p.distance+=value;return true;}return false;}
function claim(c,tier){const r=rewards[tier-1];if(!r||r.tier!==tier||c.xp<r.xp||c.progress.claimed.includes(tier))return null;c.progress.claimed.push(tier);if(r.kind==='coins')c.coins+=r.value;else if(r.kind==='skin'){if(!c.ownedSkins.includes(r.value))c.ownedSkins.push(r.value);else c.coins+=125;}return r;}
function ownedTitles(c){return titles.filter(t=>t==='Sugar Runner'||rewards.some(r=>r.kind==='title'&&r.value===t&&c.progress.claimed.includes(r.tier)));}
const core={achievements,rewards,normalize,metric,reconcile,event,claim,ownedTitles};
if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}root.XCandyProgression=core;
})(globalThis);
