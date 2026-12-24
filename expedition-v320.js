/* V0.8: offline island expedition and local career progression. */
(function(root){'use strict';
const KEY='xcandy.career.v1';
const skinData=typeof module!=='undefined'&&module.exports?require('./locker.js'):root.XCandySkinData;
const progress=typeof module!=='undefined'&&module.exports?require('./progression-v320.js'):root.XCandyProgression;
const blank=()=>({progress:progress.normalize(null),crystalBest:0,crystalRuns:0,royaleWins:0,royaleRuns:0,xp:0,coins:0,completed:0,best:null,legacyBest:null,makeoverBest:null,history:[],...skinData.normalize(null)});
function load(storage){try{const v=JSON.parse(storage.getItem(KEY)||'null');if(!v)return blank();const n=x=>Number.isFinite(x)&&x>=0?Math.floor(x):0;return {progress:progress.normalize(v.progress),...skinData.normalize(v),crystalBest:n(v.crystalBest),crystalRuns:n(v.crystalRuns),royaleWins:n(v.royaleWins),royaleRuns:n(v.royaleRuns),xp:n(v.xp),coins:n(v.coins),completed:n(v.completed),best:v.course===500&&Number.isFinite(v.best)&&v.best>=0?v.best:null,legacyBest:v.course===500?(Number.isFinite(v.legacyBest)&&v.legacyBest>=0?v.legacyBest:null):(Number.isFinite(v.best)&&v.best>=0?v.best:null),makeoverBest:Number.isFinite(v.makeoverBest)&&v.makeoverBest>=0?v.makeoverBest:null,course:500,history:Array.isArray(v.history)?v.history.filter(h=>Number.isFinite(h?.time)&&h.time>=0).slice(0,8):[]};}catch{return blank();}}
function fresh(){return {visited:new Set(),time:0,complete:false};}
function step(s,p,dt,regions){if(s.complete)return false;s.time+=Math.max(0,Number.isFinite(dt)?dt:0);for(const r of regions)if(Math.hypot(p.x-r.x,p.z-r.z)<30)s.visited.add(r.name);s.complete=regions.length>0&&s.visited.size===regions.length;return s.complete;}
function reward(c,s){if(!s.complete)return c;return {...c,course:500,xp:c.xp+250,coins:c.coins+75,completed:c.completed+1,makeoverBest:c.makeoverBest==null?s.time:Math.min(c.makeoverBest,s.time),history:[{time:s.time,course:"makeover"},...c.history].slice(0,8)};}
function time(t){if(t===null)return '—';const n=Math.floor(t);return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}
if(typeof module!=='undefined'&&module.exports){module.exports={load,fresh,step,reward,time};return;}
root.XCandyExpedition=function(){const $=id=>document.getElementById(id);let storage;try{storage=root.localStorage;}catch{}let career=load(storage),run=null,refresh=0,progressDirty=false;
function save(){let saved=true;try{storage.setItem(KEY,JSON.stringify(career));progressDirty=false;}catch{saved=false;}return saved;}
function announce(unlocked){if(unlocked.length)root.dispatchEvent(new CustomEvent('xcandy-achievements',{detail:unlocked}));}
function commit(){const unlocked=progress.reconcile(career);const saved=save();render();announce(unlocked);return saved;}
function track(kind,value){if(!progress.event(career,kind,value))return;progressDirty=true;if(kind==='distance'){const unlocked=progress.reconcile(career);if(unlocked.length){save();render();announce(unlocked);}return;}commit();}
function claim(tier){const r=progress.claim(career,tier);if(!r)return false;commit();return true;}
function setTitle(title){if(!progress.ownedTitles(career).includes(title))return false;career.progress.title=title;commit();return true;}
function flush(){if(progressDirty)save();}
root.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
function render(){ $('careerLevel').textContent='LEVEL '+(1+Math.floor(career.xp/500));$('careerXP').textContent=career.xp+' XP';$('careerCoins').textContent=career.coins+' Candy Coins';$('careerStats').textContent=`Expeditions completed: ${career.completed} · New island best: ${time(career.makeoverBest)} · Compact best: ${time(career.best)}${career.legacyBest!==null?` · Original best: ${time(career.legacyBest)}`:``}`;$('careerContestStats').textContent=`Royale wins: ${career.royaleWins}/${career.royaleRuns} · Crystal Rush best: ${career.crystalBest} · Runs: ${career.crystalRuns}`;$('careerHistory').textContent=career.history.length?'Recent times: '+career.history.map(h=>time(h.time)+(h.course==="makeover"?" (new island)":h.course===500?" (compact)":" (original)")).join(' · '):'No completed expeditions yet.'; }
function hud(){if(!run)return;$('expCount').textContent=run.visited.size+' / '+root.XCandyIslandCore.regions.length;$('expTime').textContent=time(run.time);$('expList').textContent=root.XCandyIslandCore.regions.map(r=>(run.visited.has(r.name)?'✓ ':'○ ')+r.name).join('  ·  ');}
function stop(){run=null;$('expHud').hidden=true;$('expResult').hidden=true;}
function begin(){stop();run=fresh();refresh=0;$('expHud').hidden=false;hud();}
function update(p,dt){if(!run||run.complete)return false;const prev=run.visited.size;const done=step(run,p,dt,root.XCandyIslandCore.regions);refresh+=dt;if(prev!==run.visited.size||refresh>.25){refresh=0;hud();}if(done){career=reward(career,run);let saved=commit();$('expHud').hidden=true;$('expResultTime').textContent=time(run.time);$('expReward').textContent='+250 XP · +75 Candy Coins'+(saved?'':' · Session only');$('expResult').hidden=false;}return done;}
function change(result){if(!result.ok)return result;career=result.career;let saved=commit();return {ok:true,saved};}
function addContest(mode,score,won,reward){career={...career,xp:career.xp+reward.xp,coins:career.coins+reward.coins};if(mode==='royale'){career.royaleRuns++;if(won)career.royaleWins++;}else{career.crystalRuns++;career.crystalBest=Math.max(career.crystalBest,score);}let saved=commit();return saved;}
commit();return{begin,stop,update,render,addContest,track,claim,setTitle,flush,isRunning:()=>!!run&&!run.complete,getCareer:()=>({...career,progress:progress.normalize(career.progress),ownedSkins:career.ownedSkins.slice()}),buySkin:id=>change(skinData.purchase(career,id)),equipSkin:id=>change(skinData.equip(career,id))};};
})(globalThis);
