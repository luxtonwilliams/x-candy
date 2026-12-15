/* X Candy V0.8.2 — cosmetic-only locker; no real money. */
(function(root){'use strict';
const skins=[
 {id:'runner',name:'Sugar Runner',rarity:'Sugar-Dusted',color:'#a6a9b5',price:0,desc:'The original Candy Bot: glossy pink helmet, white armor and cyan lights.',palette:{}},
 {id:'mint',name:'Mint Dash',rarity:'Glazed',color:'#53d980',price:75,desc:'Mint-green robot armor with fresh lime accents.',palette:{hood:'#4ccab0',berry:'#236e64',pants:'#244d58',hair:'#397c6c',cyan:'#e3ffad',pink:'#a9f0d8'}},
 {id:'pepper',name:'Peppermint',rarity:'Crystalline',color:'#4aaaff',price:150,desc:'Peppermint-red robot armor with snowy white details.',palette:{hood:'#ed455c',berry:'#a62943',pants:'#723645',hair:'#f3eee9',cyan:'#f5f6ed',pink:'#ff8793'}},
 {id:'choco',name:'Cocoa Scout',rarity:'Enchanted',color:'#b77aff',price:225,desc:'Chocolate-colored robot armor, caramel tones and golden accents.',palette:{hood:'#a16b48',berry:'#70402c',pants:'#48302b',hair:'#51332a',cyan:'#ffce73',pink:'#e5a76e'}},
 {id:'gummy',name:'Gummy Glow',rarity:'Sugarcharged',color:'#ff69bb',price:300,desc:'Lime candy armor and bright purple robot panels.',palette:{skin:'#89e3a4',hood:'#a65cf4',berry:'#6637ac',pants:'#435780',hair:'#39ba93',cyan:'#ffce72',pink:'#b0f98a'}},
 {id:'sector',name:'Sector X Explorer',rarity:'X-Class',color:'#54e8f7',price:450,desc:'Dark futuristic robot armor with luminous cyan accents.',palette:{hood:'#3e425f',berry:'#223049',pants:'#252842',hair:'#a8d8e7',cyan:'#54e8f7',pink:'#62a1ee',cream:'#9ffaff'}}
];
const byId=id=>skins.find(s=>s.id===id);
function normalize(v){const owned=['runner',...new Set(Array.isArray(v?.ownedSkins)?v.ownedSkins.filter(id=>id!=='runner'&&byId(id)):[])];return {ownedSkins:owned,equippedSkin:owned.includes(v?.equippedSkin)?v.equippedSkin:'runner'};}
function purchase(c,id){const s=byId(id);const state=normalize(c);if(!s)return {ok:false,reason:'Unknown skin',career:c};if(state.ownedSkins.includes(id))return {ok:false,reason:'Already owned',career:c};if(!Number.isFinite(c.coins)||c.coins<s.price)return {ok:false,reason:'Not enough Candy Coins',career:c};return {ok:true,career:{...c,...state,coins:c.coins-s.price,ownedSkins:[...state.ownedSkins,id]}};}
function equip(c,id){const state=normalize(c);if(!state.ownedSkins.includes(id))return {ok:false,reason:'Unlock this skin first',career:c};return {ok:true,career:{...c,...state,equippedSkin:id}};}
if(typeof module!=='undefined'&&module.exports){module.exports={skins,normalize,purchase,equip};return;}
root.XCandySkinData={skins,normalize,purchase,equip};
root.XCandyLocker=function(B,avatarMeshes,career,onAppearance){const $=id=>document.getElementById(id);let selected=career.getCareer().equippedSkin,notice='';
 // Clone only the avatar's materials. Some original materials are shared by terrain and trees.
 const mats=new Map();for(const m of avatarMeshes){const src=m.material;if(!src)continue;if(!mats.has(src)){const copy=src.clone('locker avatar '+src.name);mats.set(src,{copy,base:src.diffuseColor.clone(),shine:src.emissiveColor.clone()});}m.material=mats.get(src).copy;}
 function apply(id){const s=byId(id)||skins[0];for(const [src,m] of mats){m.copy.diffuseColor=s.palette[src.name]?B.Color3.FromHexString(s.palette[src.name]):m.base.clone();m.copy.emissiveColor=src.name==='cyan'&&id==='sector'?B.Color3.FromHexString('#185e70'):m.shine.clone();}onAppearance?.(s);return s;}
 function label(id,preview=false){const s=byId(id)||skins[0];$('avatarName').textContent=s.name.toUpperCase();$('avatarSubtitle').textContent=preview?'Locker preview':s.rarity+' · Equipped';$('hudAvatarName').textContent=s.name.toUpperCase();$('invAvatarName').textContent=s.name.toUpperCase()+' / EQUIPMENT';}
 function sync(){const c=career.getCareer();apply(c.equippedSkin);label(c.equippedSkin);}
 function render(){const c=career.getCareer(),s=byId(selected)||skins[0],owned=c.ownedSkins.includes(s.id),equipped=c.equippedSkin===s.id;const list=$('skinList');list.replaceChildren();for(const skin of skins){const b=document.createElement('button');b.type='button';b.className='skin-card'+(skin.id===s.id?' selected':'');b.style.setProperty('--rar',skin.color);b.setAttribute('aria-pressed',String(skin.id===s.id));const dot=document.createElement('span');dot.className='skin-swatch';dot.style.background=skin.palette.hood||'#f43879';const detail=document.createElement('span');const name=document.createElement('strong');name.textContent=skin.name;const sub=document.createElement('small');sub.textContent=skin.rarity+' · '+(c.equippedSkin===skin.id?'Equipped':c.ownedSkins.includes(skin.id)?'Owned':skin.price+' coins');detail.append(name,sub);b.append(dot,detail);b.onclick=()=>{selected=skin.id;notice='';render();};list.append(b);}
 $('skinName').textContent=s.name;$('skinRarity').textContent=s.rarity;$('skinRarity').style.color=s.color;$('skinDescription').textContent=s.desc;$('skinBalance').textContent=c.coins+' Candy Coins · '+c.ownedSkins.length+'/'+skins.length+' owned';$('skinAction').textContent=equipped?'Equipped':owned?'Equip skin':'Unlock · '+s.price+' coins';$('skinAction').disabled=equipped||(!owned&&c.coins<s.price);$('skinNotice').textContent=notice||(!owned&&c.coins<s.price?'Earn '+(s.price-c.coins)+' more coins in Island Expedition.':'Cosmetic only · identical gameplay for every skin.');apply(s.id);label(s.id,true);}
 $('skinAction').onclick=()=>{const c=career.getCareer();const r=c.ownedSkins.includes(selected)?career.equipSkin(selected):career.buySkin(selected);notice=r.ok?(r.saved?'Saved.':'Session only: browser storage unavailable.') :r.reason;render();};
 function open(){selected=career.getCareer().equippedSkin;notice='';render();}
 sync();return{open,sync};
};
})(globalThis);
