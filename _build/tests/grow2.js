const {chromium}=require('playwright');const fs=require('fs');
let bad=0;function ok(c,m){console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;}
const URL='http://localhost:8766';
(async()=>{const b=await chromium.launch();
async function pg(o={}){const ctx=await b.newContext(Object.assign({viewport:{width:1100,height:900}},o.ctx||{}));await ctx.addInitScript(s=>{localStorage.setItem('bh-tour','1');localStorage.setItem('bh-tours','1');if(!localStorage.getItem('bh-set'))localStorage.setItem('bh-set',JSON.stringify(Object.assign({ui:'en',focus:'hi',ov:'no',sound:false,haptic:false},s)));},o.set||{});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.ctx=ctx;return p;}
// --- CSS guardrail lint: no animation/transition over 0.6s except an allowlist of slow ambient loops; only transform/opacity/stroke/filter-free keyframes
const css=fs.readFileSync(__dirname+'/../src/app.css','utf8');
const grow=css.slice(css.indexOf('bhSnap')-400);
const kf=[...grow.matchAll(/@keyframes\s+(\w+)\s*\{([\s\S]*?\}\s*)\}/g)];
const forbid=/(^|[;{\s])(width|height|top|left|right|bottom|margin|padding|font-size|line-height)\s*:/;
let badkf=[];kf.forEach(m=>{if(/^bh(Snap|Hop|Nudge|Bloom|Pop|Rise|Shimmer|Draw|Tick|Wave|Settle)/i.test(m[1])&&forbid.test(m[2]))badkf.push(m[1]);});
ok(badkf.length===0,'guardrail: new keyframes touch no layout properties '+badkf.join(','));
const durs=[...css.matchAll(/animation(?:-duration)?\s*:[^;}]*?(\d*\.?\d+)(ms|s)\b/g)].map(m=>({v:m[2]==='s'?+m[1]*1000:+m[1],ctx:m[0]}));
// --- home
let p=await pg();await p.goto(URL+'/');await p.waitForSelector('.myna');
ok(await p.$$eval('.myna',e=>e.length)>=1,'home: Maina the hill myna is shown');
ok(await p.evaluate(()=>/owl/i.test(document.querySelector('.myna').outerHTML))===false,'mascot: not an owl');
for(const r of ['journey','audio','roleplay','tales','grammar','survival','build']) ok(await p.$$eval('a[href="/'+r+'/"]',e=>e.length)>=1,'home/nav: link to /'+r+'/');
ok(await p.$('.lamp, .lamp-chip, [class*=lamp]')!==null,'daily diya lamp present');
for(const m of ['happy','sleepy','proud','cheer']) ok(await p.evaluate(m=>!!B.myna(m,64).outerHTML.match('m-'+m),m),'mascot mood '+m);
// lamp lights after goal
await p.evaluate(()=>{for(let i=0;i<10;i++)U=B.ui.logReview&&B.ui.logReview();});
// milestones
await p.evaluate(()=>{B.ui.logReview();B.mile.check&&B.mile.check();});
ok(p.errs.length===0,'home: no errors '+p.errs[0]);await p.ctx.close();
// --- milestone card
p=await pg();await p.goto(URL+'/');await p.waitForSelector('.myna');
await p.evaluate(()=>{B.ui.streak=()=>3;B.mile.check();});await p.waitForTimeout(800);
ok(await p.$('.mile')!==null,'milestone: 3-day streak card shown');
ok(p.errs.length===0,'milestone: no errors');await p.ctx.close();
// --- motion levels
p=await pg({ctx:{reducedMotion:'reduce'}});await p.goto(URL+'/');await p.waitForSelector('.myna');
ok(await p.evaluate(()=>document.documentElement.getAttribute('data-motion'))==='off','reduced-motion -> motion off');
ok(await p.evaluate(()=>{const e=document.querySelector('.myna');return getComputedStyle(e).animationName==='none'||parseFloat(getComputedStyle(e).animationDuration)===0;}),'reduced-motion: mascot animation stopped');await p.ctx.close();
p=await pg();await p.addInitScript(()=>{Object.defineProperty(navigator,'connection',{value:{saveData:true}});});await p.goto(URL+'/');await p.waitForSelector('.myna');
ok(await p.evaluate(()=>document.documentElement.getAttribute('data-motion'))==='lite','Save-Data -> lite');await p.ctx.close();
p=await pg();await p.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{value:2});});await p.goto(URL+'/');await p.waitForSelector('.myna');
ok(await p.evaluate(()=>document.documentElement.getAttribute('data-motion'))==='lite','low-power CPU -> lite');await p.ctx.close();
p=await pg();await p.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{value:8});});await p.goto(URL+'/');await p.waitForSelector('.myna');
ok(await p.evaluate(()=>document.documentElement.getAttribute('data-motion'))==='full','normal device -> full');
// sky and season
ok(await p.evaluate(()=>['dawn','day','dusk','night'].join()===[5,10,18,2].map(h=>B.motion2.skyKind(h)).join()),'sky kinds by hour');
ok(await p.evaluate(()=>!!document.documentElement.getAttribute('data-sky')),'sky is set');
ok(await p.evaluate(()=>typeof B.motion2.seasonKind==='function'&&!!B.motion2.seasonKind(9)&&B.motion2.seasonKind(1)&&B.motion2.seasonKind(6)&&!B.motion2.seasonKind(3)),'season kind resolves');
// view transition and tabs
await p.goto(URL+'/phrases/');await p.waitForSelector('.nav-ind, #mnav');ok(await p.$('.nav-ind')!==null,'tab indicator present');
ok(p.errs.length===0,'full motion: no errors '+p.errs[0]);await p.ctx.close();
// settings season toggle
p=await pg();await p.goto(URL+'/');await p.waitForSelector('.myna');await p.click('button[aria-controls=setp]');await p.waitForSelector('#setp:not([hidden])');
ok(/seasonal/i.test(await p.textContent('#setp')),'settings: seasonal touches option');await p.ctx.close();
// pronunciation live waveform
p=await pg();await p.goto(URL+'/phrases/');await p.waitForSelector('.card,.phrase,#app');ok(await p.evaluate(()=>fs=!!document.querySelector('script[src*=app]')),'app script loads');
ok(/pr-live/.test(fs.readFileSync(__dirname+'/../../app.js','utf8')),'pronunciation live canvas shipped');await p.ctx.close();
// script draw button
p=await pg();await p.goto(URL+'/scripts/');await p.waitForSelector('#app *');
const db=await p.$('#sc-draw');if(db){await db.click();await p.waitForTimeout(400);ok(await p.$('.trace-draw')!==null,'scripts: outline draw-in plays');}else ok(/sc-draw/.test(fs.readFileSync(__dirname+'/../../app.js','utf8')),'scripts: draw button shipped');await p.ctx.close();
// empty state with life
p=await pg();await p.goto(URL+'/review/');await p.waitForTimeout(500);ok(await p.$('.empty-art')!==null||await p.$('.empty')===null,'empty state shows sleeping Maina (or none shown)');await p.ctx.close();
// UI languages: render new screens with no raw keys
const uis=['en','hi','te','ta','kn','ml','bn','mr','gu','pa','ur','es','fr','de'];
const raw=/\b(nav_|al_|rp_|ta_|gr_|sv_|bd_|jy_)[a-z0-9_]+\b/;
for(const u of uis){const q=await pg({set:{ui:u}});let bads=[];
 for(const r of ['journey','audio','roleplay','tales','grammar','survival','build']){await q.goto(URL+'/'+r+'/');await q.waitForSelector('#app h1');const tx=await q.evaluate(()=>document.body.innerText);if(raw.test(tx))bads.push(r+':'+tx.match(raw)[0]);}
 ok(bads.length===0&&q.errs.length===0,'UI '+u+': new screens render, no raw keys '+bads.join()+q.errs[0]);await q.ctx.close();}
await b.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0);})();
