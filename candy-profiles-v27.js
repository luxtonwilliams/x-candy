/* X Candy V2.7.1 — fictional arcade candy-magic parameters.
 * reach = virtual island units; interval, animation, travel = seconds.
 * The visuals are decorative and independent of the instant candy-tag game rule.
 * Edit these profiles to tune the arcade feel without editing other scripts.
 */
(function(root){'use strict';
 const profiles={
  gumblast:{name:'Gumball Blaster',icon:'🫧',color:'#ff86ce',rarity:'Glazed',interval:.55,reach:24,animation:.46,travel:.48,shape:'bubble',size:[1,1,1],reticle:'round',rhythm:'Medium',reachLabel:'Medium',description:'Round pink gumballs',seconds:.65,pace:.85,points:22},
  lemonlantern:{name:'Jelly Burst',icon:'🍋',color:'#bcf371',rarity:'Glazed',interval:.30,reach:15,animation:.25,travel:.36,shape:'jelly',size:[.69,.55,.69],reticle:'wide',rhythm:'Fast',reachLabel:'Short',description:'Small lime jelly blobs',seconds:.35,pace:.95,points:12},
  starwand:{name:'Candy Laser',icon:'✨',color:'#fa82ea',rarity:'Enchanted',interval:.62,reach:35,animation:.49,travel:.32,shape:'spark',size:[.22,.22,2.8],reticle:'star',rhythm:'Medium',reachLabel:'Long',description:'Thin pink candy-energy streaks',seconds:.45,pace:.94,points:22},
  chocosplash:{name:'Chocolate Cannon',icon:'🍫',color:'#d39a67',rarity:'Crystalline',interval:.96,reach:14,animation:.77,travel:.58,shape:'chunk',size:[1.65,1.40,1.50],reticle:'square',rhythm:'Slow',reachLabel:'Short',description:'Large chocolate chunks',seconds:1.1,pace:.70,points:32},
  frostfreeze:{name:'Soda Splasher',icon:'🥤',color:'#80e6ff',rarity:'Glazed',interval:.38,reach:22,animation:.30,travel:.40,shape:'fizz',size:[.82,.9,.82],reticle:'fizz',rhythm:'Fast',reachLabel:'Medium',description:'Bright fizzy soda bubbles',seconds:.48,pace:.8,points:15},
  licoriceloop:{name:'Licorice Blaster',icon:'🍬',color:'#e0557b',rarity:'Enchanted',interval:.65,reach:32,animation:.53,travel:.50,shape:'ribbon',size:[.80,.80,1.25],reticle:'diamond',rhythm:'Medium',reachLabel:'Long',description:'Twisting red licorice loops',seconds:.65,pace:.85,points:23},
  rainbowpulse:{name:'Crystal Beam',icon:'💎',color:'#bf8bff',rarity:'Royal',interval:1.05,reach:44,animation:.82,travel:.52,shape:'crystal',size:[.46,.46,2.1],reticle:'crystal',rhythm:'Slow',reachLabel:'Extra long',description:'Slender glowing purple crystals',seconds:.7,pace:.8,points:28}
 };
 const soundNames={gumblast:'Gumball pop',lemonlantern:'Double jelly plop',starwand:'Candy shimmer',chocosplash:'Chocolate thump',frostfreeze:'Soda fizz',licoriceloop:'Licorice twirl',rainbowpulse:'Crystal chime'};
 for(const [id,p] of Object.entries(profiles)){p.sound=Object.freeze({file:'candy-sfx-'+id+'.wav',label:soundNames[id],enabled:true,volume:0.8});Object.freeze(p.size);Object.freeze(p);}
 Object.freeze(profiles);
 const api={profiles,ids:Object.freeze(Object.keys(profiles)),get:id=>profiles[id]||null};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XCandyProfiles=api;
})(globalThis);
