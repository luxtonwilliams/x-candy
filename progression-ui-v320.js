(function(root){'use strict';
const P=root.XCandyProgression,$=id=>document.getElementById(id);
root.XCandyProgressUI=(function(){let career=null,filter='All',queued=[],timer=null;
 function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
 function format(n){return Math.floor(n).toLocaleString('en-US');}
 function rewardText(r,c){if(r.kind==='coins')return r.value+' Candy Coins';if(r.kind==='title')return r.value+' · Title';const name=root.XCandySkinData.skins.find(s=>s.id===r.value)?.name||r.value;return name+' · Outfit'+(c.ownedSkins.includes(r.value)&&!c.progress.claimed.includes(r.tier)?' (125 coins if owned)':'');}
 function achievementPanel(c){const box=$('xcAchievementList');box.replaceChildren();const count=c.progress.unlocked.length;$('xcAchievementCount').textContent=count+' / '+P.achievements.length+' unlocked';$('xcAchievementBar').value=count;
 for(const a of P.achievements){if(filter!=='All'&&a.category!==filter&&!(filter==='Unlocked'&&c.progress.unlocked.includes(a.id)))continue;const done=c.progress.unlocked.includes(a.id),n=Math.min(a.target,P.metric(c,a)),row=el('article','xc-progress-row'+(done?' unlocked':''));const icon=el('span','xc-reward-icon',a.icon),copy=el('div','xc-progress-copy');copy.append(el('strong','',a.name),el('small','',a.description),el('small','xc-rarity',a.rarity+' · +'+a.xp+' XP'));const bar=el('progress','xc-row-meter');bar.max=a.target;bar.value=n;bar.setAttribute('aria-label',a.name+' progress');copy.append(bar,el('small','',done?'✓ Unlocked':format(n)+' / '+format(a.target)));row.append(icon,copy);box.append(row);}
 if(!box.childElementCount)box.append(el('p','','No achievements unlocked in this category yet.'));
 }
 function passPanel(c){const tier=Math.min(P.rewards.length,Math.floor(c.xp/250)),claimed=c.progress.claimed.length;$('xcPassCount').textContent='Tier '+tier+' / '+P.rewards.length+' · '+claimed+' claimed';$('xcPassXP').textContent=tier===P.rewards.length?'Pass completed — claim any remaining rewards':format(c.xp)+' / '+format((tier+1)*250)+' XP';$('xcPassBar').value=tier===P.rewards.length?250:c.xp%250;
 const box=$('xcPassRewards');box.replaceChildren();for(const r of P.rewards){const claimed=c.progress.claimed.includes(r.tier),ready=c.xp>=r.xp,row=el('article','xc-progress-row'+(claimed?' unlocked':ready?' ready':'')),icon=el('span','xc-reward-icon',r.kind==='coins'?'🪙':r.kind==='skin'?'🎨':'🏅'),copy=el('div','xc-progress-copy');copy.append(el('small','xc-rarity','TIER '+r.tier+' · '+format(r.xp)+' XP'),el('strong','',rewardText(r,c)));const b=el('button','xc-claim',claimed?'Claimed':ready?'Claim':'Locked');b.type='button';b.disabled=claimed||!ready;b.onclick=()=>{if(career.claim(r.tier)){refresh();$('xcPassNotice').textContent='Reward claimed!';}};row.append(icon,copy,b);box.append(row);}
 const select=$('xcPlayerTitle');select.replaceChildren();for(const title of P.ownedTitles(c)){const o=el('option','',title);o.value=title;select.append(o);}select.value=c.progress.title;$('xcProfileTitle').textContent=c.progress.title;
 }
 function refresh(){if(!career)return;const c=career.getCareer();achievementPanel(c);passPanel(c);}
 function toastNext(){const toast=$('xcAchievementToast');if(!queued.length){toast.hidden=true;timer=null;return;}const a=queued.shift();$('xcToastName').textContent=a.name;$('xcToastReward').textContent=a.description+' · +'+a.xp+' XP';toast.hidden=false;timer=setTimeout(toastNext,2800);}
 function init(c){career=c;$('xcAchievementFilter').onchange=e=>{filter=e.target.value;refresh();};$('xcPlayerTitle').onchange=e=>{career.setTitle(e.target.value);refresh();};root.addEventListener('xcandy-achievements',e=>{queued.push(...e.detail);if(!timer)toastNext();refresh();});refresh();}
 return{init,refresh};
})();
})(globalThis);
