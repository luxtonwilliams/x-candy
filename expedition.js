/* V0.8: offline island expedition and local career progression. */
(function(root){'use strict';
const KEY='xcandy.career.v1';
const skinData=typeof module!=='undefined'&&module.exports?require('./locker.js'):root.XCandySkinData;
const blank=()=>({xp:0,coins:0,completed:0,best:null,legacyBest:null,history:[],...skinData.normalize(null)});
function load(storage){try{const v=JSON.parse(storage.getItem(KEY)||'null');if(!v)return blank();const n=x=>Number.isFinite(x)&&x>=0?Math.floor(x):0;return {...skinData.normalize(v),xp:n(v.xp),coins:n(v.coins),completed:n(v.completed),best:v.course===500&&Number.isFinite(v.best)&&v.best>=0?v.best:null,legacyBest:v.course===500?(Number.isFinite(v.legacyBest)&&v.legacyBest>=0?v.legacyBest:null):(Number.isFinite(v.best)&&v.best>=0?v.best:null),course:500,history:Array.isArray(v.history)?v.history.filter(h=>Number.isFinite(h?.time)&&h.time>=0).slice(0,8):[]};}catch{return blank();}}
function fresh(){return {visited:new Set(),time:0,complete:false};}
function step(s,p,dt,regions){if(s.complete)return false;s.time+=Math.max(0,Number.isFinite(dt)?dt:0);for(const r of regions)if(Math.hypot(p.x-r.x,p.z-r.z)<30)s.visited.add(r.name);s.complete=regions.length>0&&s.visited.size===regions.length;return s.complete;}
function reward(c,s){if(!s.complete)return c;return {...c,course:500,xp:c.xp+250,coins:c.coins+75,completed:c.completed+1,best:c.best===null?s.time:Math.min(c.best,s.time),history:[{time:s.time,course:500},...c.history].slice(0,8)};}
function time(t){if(t===null)return '—';const n=Math.floor(t);return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}
if(typeof module!=='undefined'&&module.exports){module.exports={load,fresh,step,reward,time};return;}
root.XCandyExpedition=function(){const $=id=>document.getElementById(id);let storage;try{storage=root.localStorage;}catch{}let career=load(storage),run=null,refresh=0;
function render(){ $('careerLevel').textContent='LEVEL '+(1+Math.floor(career.xp/500));$('careerXP').textContent=career.xp+' XP';$('careerCoins').textContent=career.coins+' Candy Coins';$('careerStats').textContent=`Expeditions completed: ${career.completed} · Compact best: ${time(career.best)}${career.legacyBest!==null?` · Original best: ${time(career.legacyBest)}`:``}`;$('careerHistory').textContent=career.history.length?'Recent times: '+career.history.map(h=>time(h.time)+(h.course===500?" (compact)":" (original)")).join(' · '):'No completed expeditions yet.'; }
function hud(){if(!run)return;$('expCount').textContent=run.visited.size+' / 8';$('expTime').textContent=time(run.time);$('expList').textContent=root.XCandyIslandCore.regions.map(r=>(run.visited.has(r.name)?'✓ ':'○ ')+r.name).join('  ·  ');}
function stop(){run=null;$('expHud').hidden=true;$('expResult').hidden=true;}
function begin(){stop();run=fresh();refresh=0;$('expHud').hidden=false;hud();}
function update(p,dt){if(!run||run.complete)return false;const prev=run.visited.size;const done=step(run,p,dt,root.XCandyIslandCore.regions);refresh+=dt;if(prev!==run.visited.size||refresh>.25){refresh=0;hud();}if(done){career=reward(career,run);let saved=true;try{storage.setItem(KEY,JSON.stringify(career));}catch{saved=false;}render();$('expHud').hidden=true;$('expResultTime').textContent=time(run.time);$('expReward').textContent='+250 XP · +75 Candy Coins'+(saved?'':' · Session only');$('expResult').hidden=false;}return done;}
function change(result){if(!result.ok)return result;career=result.career;let saved=true;try{storage.setItem(KEY,JSON.stringify(career));}catch{saved=false;}render();return {ok:true,saved};}
render();return{begin,stop,update,render,isRunning:()=>!!run&&!run.complete,getCareer:()=>({...career,ownedSkins:career.ownedSkins.slice()}),buySkin:id=>change(skinData.purchase(career,id)),equipSkin:id=>change(skinData.equip(career,id))};};
})(globalThis);
