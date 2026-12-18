/* Visual locomotion state machine only; never writes gameplay position or physics. */
(function(root){'use strict';
 const previews=['Idle_Loop','Walk_Loop','Run_Loop','Sprint_Loop','Jump_Start','Airborne_Loop','Land','Mantle','Swim_Loop','Wall_Run_Left_Loop','Wall_Run_Right_Loop','Candy_Grind_Loop','Victory_Celebration'];
 const extra=['Candy_Blast_Single','Candy_Inspect','Elimination_Sugar_Teleport','Victory_Confetti_Jump'];
 const durations={Candy_Blast_Single:1,Candy_Inspect:2.1,Elimination_Sugar_Teleport:1.45,Victory_Confetti_Jump:3};
 previews.push(...extra,"Run_Candy_Gesture","Sprint_Candy_Gesture","Arrival_Sequence");durations.Arrival_Sequence=7.2;
 const oneShots=new Set(['V3_Jump_Start','V3_Land','V3_Mantle','V3_Victory_Celebration','Jump','Victory','Glider_Deploy','Glider_Land','Freefall_Enter','Freefall_To_Glider',...extra.map(n=>'V4_'+n)]);
 function create(){let wasGrounded=true,airTime=0,landTime=0,sprintTime=0,wasGlide=false;
  function reset(){wasGrounded=true;airTime=landTime=sprintTime=0;wasGlide=false;}
  function step(p,playing,dt,glideClip,celebrating,preview,riding=false){dt=Math.max(0,Math.min(.1,dt||0));
   if(!playing){reset();return celebrating?'V3_Victory_Celebration':extra.includes(preview)?'V4_'+preview:previews.includes(preview)?'V3_'+preview:'V3_Idle_Loop';}
   if(riding){reset();return 'V3_Idle_Loop';}
   if(glideClip){wasGrounded=!!p.grounded;wasGlide=true;airTime=landTime=0;return glideClip;}
   if(p.swimming||p.grinding){wasGrounded=!!p.grounded;wasGlide=false;airTime=landTime=sprintTime=0;return p.grinding?'V3_Candy_Grind_Loop':p.moving?'V3_Swim_Loop':'V3_Idle_Loop';}
   if(!p.grounded){if(wasGrounded){airTime=0;landTime=0;}else airTime+=dt;const starting=!wasGlide&&p.vy>0&&airTime<.40;wasGrounded=false;return starting?'V3_Jump_Start':'V3_Airborne_Loop';}
   if(!wasGrounded&&!wasGlide)landTime=.40;wasGrounded=true;wasGlide=false;airTime=0;
   if(landTime>0){landTime=Math.max(0,landTime-dt);if(!p.moving&&!p.sprinting)return 'V3_Land';}
   sprintTime=p.sprinting?sprintTime+dt:0;
   return !p.moving?'V3_Idle_Loop':p.sprinting?(sprintTime<.24?'V3_Run_Loop':'V3_Sprint_Loop'):'V3_Walk_Loop';
  }return {step,reset};
 }
 const api={create,previews,oneShots,durations};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyPlayerMotionV3=api;
})(globalThis);
