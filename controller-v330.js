/* X Candy HTML5 input adapter, independent of rendering and game modes. */
(function(root){'use strict';
const KEY='xcandy.controller.v330';
const defaults={enabled:true,deadzone:.18,sensitivity:1,invert:false,swapFace:false,rightPair:'2,3'};
const finite=(n,d)=>Number.isFinite(n)?n:d,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function normalize(v){return {enabled:v?.enabled!==false,deadzone:clamp(finite(v?.deadzone,.18),.05,.4),sensitivity:clamp(finite(v?.sensitivity,1),.4,2),invert:!!v?.invert,swapFace:!!v?.swapFace,rightPair:['2,3','3,4','4,5'].includes(v?.rightPair)?v.rightPair:'2,3'};}
function stick(x,y,deadzone){x=clamp(finite(x,0),-1,1);y=clamp(finite(y,0),-1,1);const mag=Math.hypot(x,y);if(mag<=deadzone)return {x:0,y:0};const scaled=clamp((mag-deadzone)/(1-deadzone),0,1);return {x:x/mag*scaled,y:y/mag*scaled};}
const empty=()=>({connected:false,id:'',mapping:'',moveX:0,moveY:0,lookX:0,lookY:0,held:new Set(),pressed:new Set(),used:false,raw:[]});
function create(storage,getPads){
 let settings=defaults;try{settings=normalize(JSON.parse(storage.getItem(KEY)||'null'));}catch{}settings=normalize(settings);
 let index=null,identity='',prior=new Set(),armed=false;
 function reset(){armed=false;prior.clear();}
 function set(v){settings=normalize({...settings,...v});reset();try{storage.setItem(KEY,JSON.stringify(settings));}catch{}return {...settings};}
 function poll(focused=true){const out=empty();let pads=[];try{pads=Array.from(getPads()||[]).filter(p=>p&&p.connected!==false&&p.axes.length>=2);}catch{}const p=pads.find(q=>q.index===index)||pads[0];if(!p){index=null;identity='';reset();return out;}
 out.connected=true;out.id=p.id||'Gamepad';out.mapping=p.mapping||'raw';out.raw=Array.from(p.buttons||[],(b,i)=>({index:i,pressed:!!b.pressed||finite(b.value,0)>.55})).filter(b=>b.pressed).map(b=>b.index);
 if(index!==p.index||identity!==out.id){index=p.index;identity=out.id;reset();}
 if(!focused||!settings.enabled){reset();return out;}
 const pair=out.mapping==='standard'?[2,3]:settings.rightPair.split(',').map(Number);
 const m=stick(p.axes[0],p.axes[1],settings.deadzone),r=stick(p.axes[pair[0]],p.axes[pair[1]],settings.deadzone);
 const map={jump:0,interact:1,glide:2,inventory:3,prev:4,next:5,sprint:6,use:7,map:8,menu:9,sprintAlt:10,overview:11,up:12,down:13,left:14,right:15};
 if(settings.swapFace){[map.jump,map.interact]=[map.interact,map.jump];[map.glide,map.inventory]=[map.inventory,map.glide];}
 const held=new Set(Object.keys(map).filter(k=>out.raw.includes(map[k])));
 const neutral=held.size===0&&m.x===0&&m.y===0&&r.x===0&&r.y===0;
 if(!armed){if(neutral)armed=true;prior=held;return out;}
 out.held=held;out.pressed=new Set([...held].filter(k=>!prior.has(k)));prior=held;
 out.moveX=m.x;out.moveY=-m.y;out.lookX=r.x*settings.sensitivity;out.lookY=r.y*settings.sensitivity*(settings.invert?-1:1);
 out.used=held.size>0||m.x!==0||m.y!==0||r.x!==0||r.y!==0;return out;
 }
 return{poll,reset,set,settings:()=>({...settings})};
}
const core={create,stick,normalize};if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}root.XCandyController=core;
// Accessible menu navigation: use visible, enabled controls in the current panel.
function available(scope){if(!scope)return[];return [...scope.querySelectorAll('button, select, input:not([type=hidden]), [tabindex="0"]')].filter(e=>!e.disabled&&!e.closest('[hidden]')&&e.getClientRects().length&&e.tabIndex>=0);}
function choose(scope,direction){const list=available(scope);if(!list.length)return null;const focused=document.activeElement,i=list.indexOf(focused);
 if(i<0){list[0].focus();list[0].scrollIntoView({block:'nearest',inline:'nearest'});return list[0];}
 if((direction==='left'||direction==='right')&&(focused.tagName==='SELECT'||focused.type==='range')){
  const sign=direction==='right'?1:-1;if(focused.tagName==='SELECT'){focused.selectedIndex=clamp(focused.selectedIndex+sign,0,focused.options.length-1);focused.dispatchEvent(new Event('change',{bubbles:true}));}
  else{const step=Number(focused.step)||1;focused.value=clamp(Number(focused.value)+step*sign,Number(focused.min)||0,Number(focused.max)||100);focused.dispatchEvent(new Event('input',{bubbles:true}));focused.dispatchEvent(new Event('change',{bubbles:true}));}return focused;
 }
 const a=focused.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2;
 const horizontal=direction==='left'||direction==='right',sign=direction==='right'||direction==='down'?1:-1;
 let best=null,score=Infinity;for(const e of list){if(e===focused)continue;const r=e.getBoundingClientRect(),dx=r.left+r.width/2-x,dy=r.top+r.height/2-y,along=(horizontal?dx:dy)*sign,across=Math.abs(horizontal?dy:dx);if(along<=2)continue;const metric=along+across*2.5;if(metric<score){score=metric;best=e;}}
 const next=best||list[(i+sign+list.length)%list.length];next.focus();next.scrollIntoView({block:'nearest',inline:'nearest'});return next;
}
function menu(){let last='',repeat=0;return {
 reset(){last='';repeat=0;},
 tick(s,dt,scope){const held=s.held;let dir=held.has('up')||s.moveY>.55?'up':held.has('down')||s.moveY<-.55?'down':held.has('left')||s.moveX<-.55?'left':held.has('right')||s.moveX>.55?'right':'';if(!dir){last='';repeat=0;}else if(dir!==last){last=dir;repeat=.34;choose(scope,dir);}else{repeat-=dt;if(repeat<=0){repeat=.13;choose(scope,dir);}}
 if(s.pressed.has('interact')){const controls=available(scope),f=document.activeElement;const button=controls.includes(f)?f:controls[0];if(button){button.focus();if(button.tagName==='BUTTON'||button.type==='checkbox'||button.type==='radio')button.click();else if(button.tagName==='SELECT')choose(scope,'right');}}
 }
 };}
root.XCandyControllerMenu={create:menu,available,choose};
})(globalThis);
