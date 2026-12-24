/* X Candy HTML5 input adapter, independent of rendering and game modes. */
(function(root){'use strict';
const KEY='xcandy.controller.v330';
const defaults={enabled:true,deadzone:.18,sensitivity:1,invert:false,swapFace:false,rightPair:'2,3',device:'auto',axes:null};
const finite=(n,d)=>Number.isFinite(n)?n:d,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const validAxis=a=>a&&Number.isInteger(a.i)&&a.i>=0&&a.i<64&&Math.abs(a.sign)===1&&Number.isFinite(a.center)&&Math.abs(a.center)<=.8;
function normalize(v){const axes=Array.isArray(v?.axes)&&v.axes.length===4&&v.axes.every(validAxis)&&new Set(v.axes.map(a=>a.i)).size===4?v.axes.map(a=>({i:a.i,sign:a.sign,center:a.center})):null;return {enabled:v?.enabled!==false,deadzone:clamp(finite(v?.deadzone,.18),.05,.4),sensitivity:clamp(finite(v?.sensitivity,1),.4,2),invert:!!v?.invert,swapFace:!!v?.swapFace,rightPair:['2,3','3,4','4,5','5,6'].includes(v?.rightPair)?v.rightPair:'2,3',device:typeof v?.device==='string'?v.device:'auto',axes};}
function stick(x,y,deadzone){x=clamp(finite(x,0),-1,1);y=clamp(finite(y,0),-1,1);const mag=Math.hypot(x,y);if(mag<=deadzone)return {x:0,y:0};const scaled=clamp((mag-deadzone)/(1-deadzone),0,1);return {x:x/mag*scaled,y:y/mag*scaled};}
const empty=()=>({connected:false,id:'',mapping:'',moveX:0,moveY:0,lookX:0,lookY:0,held:new Set(),pressed:new Set(),used:false,raw:[],rawAxes:[],pads:[],error:'',focus:false,leftReady:false,rightReady:false});
function axisValue(raw,a){const v=finite(raw[a.i],a.center)-a.center;const max=v>=0?1-a.center:1+a.center;return clamp(v/Math.max(.2,max)*a.sign,-1,1);}
function axisCandidate(base,current,used){let best=-1,amount=.45;for(let i=0;i<current.length;i++){if(used.includes(i)||Math.abs(finite(base[i],2))>.8)continue;const d=Math.abs(current[i]-base[i]);if(d>amount){amount=d;best=i;}}return best>=0?{i:best,sign:current[best]>=base[best]?1:-1,center:base[best]}:null;}
function create(storage,getPads){
 let settings=defaults;try{settings=normalize(JSON.parse(storage.getItem(KEY)||'null'));}catch{}settings=normalize(settings);
 let index=null,identity='',prior=new Set(),blocked=new Set(),fresh=true,leftReady=false,rightReady=false;
 function reset(){fresh=true;prior.clear();blocked.clear();leftReady=false;rightReady=false;}
 function set(v){settings=normalize({...settings,...v});reset();try{storage.setItem(KEY,JSON.stringify(settings));}catch{}return {...settings};}
 function poll(focused=true){const out=empty();let pads=[];out.focus=focused;try{pads=Array.from(getPads()||[]).filter(p=>p&&p.connected!==false&&p.axes&&p.buttons);}catch(e){out.error=e?.name||'Gamepad API error';}
 out.pads=pads.map(p=>({value:String(p.index),id:p.id||'Gamepad',mapping:p.mapping||'raw',axes:p.axes.length,buttons:p.buttons.length}));
 const pref=settings.device!=='auto'?pads.find(q=>String(q.index)===settings.device):null;
 const nintendo=pads.find(q=>/nintendo|switch|pro controller|057e/i.test(q.id||''));
 const p=pref||nintendo||pads.find(q=>q.index===index)||pads[0];if(!p){index=null;identity='';reset();return out;}
 out.connected=true;out.id=p.id||'Gamepad';out.mapping=p.mapping||'raw';out.rawAxes=Array.from(p.axes,v=>clamp(finite(v,0),-1,1));out.raw=Array.from(p.buttons||[],(b,i)=>({index:i,pressed:!!b.pressed||finite(b.value,0)>.55})).filter(b=>b.pressed).map(b=>b.index);
 if(index!==p.index||identity!==out.id){index=p.index;identity=out.id;reset();}
 if(!focused||!settings.enabled){reset();return out;}
 const pair=out.mapping==='standard'?[2,3]:settings.rightPair.split(',').map(Number);
 const axes=settings.axes||[{i:0,sign:1,center:0},{i:1,sign:-1,center:0},{i:pair[0],sign:1,center:0},{i:pair[1],sign:-1,center:0}];
 const m=stick(axisValue(out.rawAxes,axes[0]),axisValue(out.rawAxes,axes[1]),settings.deadzone),r=stick(axisValue(out.rawAxes,axes[2]),axisValue(out.rawAxes,axes[3]),settings.deadzone);
 const map={jump:0,interact:1,glide:2,inventory:3,prev:4,next:5,sprint:6,use:7,map:8,menu:9,sprintAlt:10,overview:11,up:12,down:13,left:14,right:15};
 if(settings.swapFace){[map.jump,map.interact]=[map.interact,map.jump];[map.glide,map.inventory]=[map.inventory,map.glide];}
 const held=new Set(Object.keys(map).filter(k=>out.raw.includes(map[k])));
 // Each control arms independently: misreported triggers/sticks must not block other inputs.
 if(fresh){fresh=false;blocked=new Set(held);prior.clear();}
 for(const b of blocked)if(!held.has(b))blocked.delete(b);
 const clean=new Set([...held].filter(k=>!blocked.has(k)));
 out.held=clean;out.pressed=new Set([...clean].filter(k=>!prior.has(k)));prior=clean;
 if(!leftReady&&m.x===0&&m.y===0)leftReady=true;
 if(!rightReady&&r.x===0&&r.y===0)rightReady=true;
 out.leftReady=leftReady;out.rightReady=rightReady;
 if(leftReady){out.moveX=m.x;out.moveY=m.y;}
 if(rightReady){out.lookX=r.x*settings.sensitivity;out.lookY=-r.y*settings.sensitivity*(settings.invert?-1:1);}
 out.used=clean.size>0||out.moveX!==0||out.moveY!==0||out.lookX!==0||out.lookY!==0;
 return out;
 }
 return{poll,reset,set,settings:()=>({...settings})};
}
const core={create,stick,normalize,axisCandidate};if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}root.XCandyController=core;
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
