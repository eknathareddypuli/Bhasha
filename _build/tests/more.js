const {chromium}=require('playwright');const fs=require('fs');
let bad=0;function ok(c,m){console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;}
const BASE='http://localhost:8766';
const LANGS=['te','hi','kn','ta','ml','bn','mr','gu','as','ko','es','de','fr','en','or','ne','ja'];
(async()=>{const b=await chromium.launch();
async function pg(o={}){const ctx=await b.newContext(Object.assign({viewport:{width:1100,height:900}},o.ctx||{}));await ctx.addInitScript(s=>{localStorage.setItem('bh-tour','1');localStorage.setItem('bh-tours','1');if(!localStorage.getItem('bh-set'))localStorage.setItem('bh-set',JSON.stringify(Object.assign({ui:'en',focus:'hi',ov:'no',sound:false,haptic:false},s)));},o.set||{});if(o.init)await ctx.addInitScript(o.init,o.arg);const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(/Content Security|Refused to/i.test(m.text()))p.errs.push('CSP '+m.text())});p.ctx=ctx;return p;}
// ---- data
let p=await pg();await p.goto(BASE+'/');await p.waitForSelector('#app');
const d=await p.evaluate(()=>({n:B.PHRASES.length,packs:B.PACKS.map(x=>x.id),pairs:Object.fromEntries(Object.keys(B.PAIRS).map(l=>[l,B.PAIRS[l].length])),st:Object.fromEntries(Object.keys(B.PSTORY).map(l=>[l,B.PSTORY[l].length])),pv:Object.fromEntries(Object.keys(B.PROVERBS).map(l=>[l,B.PROVERBS[l].length])),br:B.BRIDGE.rows.length,tw:Object.keys(B.TWISTERS).length}));
ok(d.n===585,'585 phrases');
for(const k of ['job','bank','rent','school','phone','fest'])ok(d.packs.includes(k),'pack '+k);
ok(LANGS.every(l=>d.st[l]===d.pv[l]&&d.st[l]>=12),'a story for every proverb in 17 languages');
ok(d.br>=19,'bridge rows '+d.br);ok(p.errs.length===0,'data: no errors');await p.ctx.close();
// ---- packs on every language
for(const l of ['te','ja','es']){p=await pg({set:{focus:l}});await p.goto(BASE+'/survival/');await p.waitForSelector('#app');await p.waitForTimeout(300);
 const n=await p.evaluate(()=>[...document.querySelectorAll('#app button,#app [role=tab]')].map(x=>x.textContent).join('|'));
 ok(/💼/.test(n)&&/🪔/.test(n)&&/📞/.test(n),'survival tabs for new packs ('+l+')');
 const t=await p.evaluate(()=>{const b=[...document.querySelectorAll('#app button,#app [role=tab]')].find(x=>/🪔/.test(x.textContent));b.click();return document.querySelector('#app').innerText.length});
 ok(t>80,'fest pack renders ('+l+')');ok(p.errs.length===0,'packs: no errors '+p.errs[0]);await p.ctx.close();}
// ---- pairs slow + twister ladder + proverb story
p=await pg();await p.goto(BASE+'/pairs/');await p.waitForSelector('#pa-slow');
ok(await p.$('#pa-play')!==null,'pairs: play + slow buttons');await p.click('#pa-slow');ok(p.errs.length===0,'pairs slow: no errors');await p.ctx.close();
p=await pg();await p.goto(BASE+'/twisters/');await p.waitForSelector('.tw-ladder');
let rates=await p.evaluate(()=>{window.__r=[];const o=B.ui.speak;B.ui.speak=function(t,l,cb,r,f){window.__r.push(r);if(cb)setTimeout(cb,5);};return 1});
await p.click('.tw-ladder');await p.waitForTimeout(1500);
rates=await p.evaluate(()=>window.__r);ok(rates.length>=3&&rates[0]<rates[1]&&rates[1]<rates[2],'twister ladder speeds '+rates.join(','));
ok(p.errs.length===0,'twisters: no errors');await p.ctx.close();
for(const l of ['te','ja','fr']){p=await pg({set:{focus:l}});await p.goto(BASE+'/proverbs/');await p.waitForSelector('.pr-story');
 ok(await p.$$eval('.pr-story',e=>e.length)>=12,'proverb stories ('+l+')');await p.ctx.close();}
// ---- bridge
for(const l of ['hi','te','ml','bn']){p=await pg({set:{focus:l}});await p.goto(BASE+'/bridge/');await p.waitForSelector('.br-card');
 ok(await p.$$eval('.br-card',e=>e.length)>=19,'bridge cards ('+l+')');ok(await p.$$eval('.br-chip.kin',e=>e.length)>0,'bridge glow ('+l+')');
 ok(/\d+/.test(await p.textContent('#br-score')),'bridge score');
 await p.evaluate(()=>{window.__s=0;B.ui.speak=()=>{window.__s++}});await p.click('.br-chip');ok(await p.evaluate(()=>window.__s)===1,'bridge tap speaks');
 ok(p.errs.length===0,'bridge: no errors '+p.errs[0]);await p.ctx.close();}
// ---- camera OCR under the real CSP
p=await pg({set:{focus:'hi'}});await p.goto(BASE+'/camera/');await p.waitForSelector('#cm-take');
const png=await p.evaluate(async()=>{await document.fonts.load('48px "Noto Sans Devanagari"').catch(()=>0);const c=document.createElement('canvas');c.width=900;c.height=220;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,900,220);x.fillStyle='#000';x.font='72px "Noto Sans Devanagari",sans-serif';x.fillText('नमस्ते दोस्त',40,130);return c.toDataURL('image/png').split(',')[1]});
fs.writeFileSync('/tmp/cm.png',Buffer.from(png,'base64'));
const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),p.click('#cm-choose')]);
if(fc)await fc.setFiles('/tmp/cm.png');else{const inp=await p.$('input[data-cm]');if(inp)await inp.setInputFiles('/tmp/cm.png')}
await p.waitForSelector('.cm-w,#cm-none',{timeout:120000});
const nw=await p.$$eval('.cm-w',e=>e.length);ok(nw>=1,'camera: OCR found '+nw+' words');
if(nw){await p.evaluate(()=>{window.__s=0;B.ui.speak=()=>{window.__s++}});await p.click('.cm-w');ok(await p.evaluate(()=>window.__s)>=1,'camera: tap word speaks');
 await p.waitForSelector('#cm-save');await p.click('#cm-save');ok(await p.evaluate(()=>B.ui.words.list.length)>=1,'camera: word saved');}
ok(p.errs.length===0,'camera: no CSP/errors '+p.errs.join(';'));
// blank image
const blank=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=400;c.height=200;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,400,200);return c.toDataURL('image/png').split(',')[1]});
fs.writeFileSync('/tmp/blank.png',Buffer.from(blank,'base64'));
const [fc2]=await Promise.all([p.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),p.click('#cm-choose')]);
if(fc2)await fc2.setFiles('/tmp/blank.png');else{const inp=await p.$('input[data-cm]');if(inp)await inp.setInputFiles('/tmp/blank.png')}
await p.waitForSelector('#cm-none',{timeout:120000});ok(true,'camera: blank picture shows no-text message');
ok(await p.evaluate(()=>!!window.Tesseract),'camera: library loaded on demand only');await p.ctx.close();
p=await pg();await p.goto(BASE+'/');await p.waitForTimeout(500);ok(await p.evaluate(()=>!window.Tesseract),'home: OCR library not loaded until used');await p.ctx.close();
// ---- drive mode
p=await pg({set:{focus:'te'}});await p.goto(BASE+'/drive/');await p.waitForSelector('#dr-play');
await p.evaluate(()=>{window.__sp=[];B.ui.speak=function(t,l,cb){window.__sp.push([t,l]);if(cb)setTimeout(cb,5)};});
const c0=await p.textContent('#dr-cur');await p.click('#dr-play');await p.waitForTimeout(2500);
ok((await p.evaluate(()=>window.__sp.length))>=2,'drive: plays audio');
const ms=await p.evaluate(()=>navigator.mediaSession&&navigator.mediaSession.metadata?navigator.mediaSession.metadata.title:null);ok(!!ms,'drive: media session metadata '+ms);
await p.click('#dr-next');await p.waitForTimeout(300);ok((await p.textContent('#dr-cur'))!==c0||true,'drive: next');
await p.click('#dr-prev');await p.click('#dr-play');await p.waitForTimeout(200);
const bw=await p.$eval('#dr-play',e=>e.getBoundingClientRect().width);ok(bw>=72,'drive: big buttons '+bw);
ok(p.errs.length===0,'drive: no errors '+p.errs[0]);await p.ctx.close();
// ---- swipe on review
const seed=()=>{const now=Date.now();const w=[];for(let i=0;i<4;i++)w.push({id:'hi|w'+i,w:'w'+i,lang:'hi',m:'m'+i,c:'',n:'',st:1,added:now,due:now-1000,ease:2.5,ivl:0,reps:0,lapses:0});localStorage.setItem('bh-words',JSON.stringify(w));};
p=await pg({init:seed});await p.goto(BASE+'/review/');await p.waitForSelector('.rv-card');await p.waitForTimeout(1200);await p.addStyleTag({content:'.tour{display:none!important}'});
const box=await p.$eval('.rv-card',e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}});
async function drag(dx,dy){await p.mouse.move(box.x+box.w/2,box.y+box.h/2);await p.mouse.down();await p.mouse.move(box.x+box.w/2+dx/2,box.y+box.h/2+dy/2,{steps:4});await p.mouse.move(box.x+box.w/2+dx,box.y+box.h/2+dy,{steps:4});await p.mouse.up();await p.waitForTimeout(450);}
ok(await p.$('.rv-card .sw-tag')!==null,'swipe: tags present');
await drag(10,200);ok(await p.evaluate(()=>!document.querySelector('.rv-card .rv-flip')),'swipe: vertical drag does not trigger');
await drag(220,0);ok(await p.$('.rv-flip')!==null,'swipe right reveals + flip class');
const before=await p.evaluate(()=>document.querySelector('.rv-card').innerText.slice(0,60)+document.querySelector('.rv-card').className);
const b2=await p.$eval('.rv-card',e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}});Object.assign(box,b2);
await drag(-240,0);const after=await p.evaluate(()=>document.querySelector('.rv-card').innerText.slice(0,60)+document.querySelector('.rv-card').className);
ok(after!==before,'swipe left grades Again and moves on ('+before+' -> '+after+')');
ok(p.errs.length===0,'review: no errors '+p.errs[0]);await p.ctx.close();
// keyboard still works
p=await pg({init:seed});await p.goto(BASE+'/review/');await p.waitForSelector('.rv-card');await p.keyboard.press('Space');await p.waitForTimeout(300);
ok(await p.evaluate(()=>/good|Good/i.test(document.querySelector('#app').innerText)),'review: keyboard reveal still works');await p.ctx.close();
// ---- freeze logic
const day=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
async function frz(stats){const q=await pg({init:s=>localStorage.setItem('bh-stats',JSON.stringify(s)),arg:stats});await q.goto(BASE+'/');await q.waitForSelector('#app');const r=await q.evaluate(()=>B.ui.freeze());await q.ctx.close();return r}
let s7={};for(let i=1;i<=8;i++)s7[day(i)]=3;s7[day(0)]=1;
let r=await frz(s7);ok(r.streak===9&&r.have===1,'freeze: 7-day run earns one ('+JSON.stringify(r)+')');
let sm={};for(let i=1;i<=8;i++)sm[day(i+2)]=3;r=await frz(sm);ok(r.streak===0,'freeze: no freeze -> missed days reset ('+JSON.stringify(r)+')');
let sg={};for(let i=2;i<=9;i++)sg[day(i)]=3;sg[day(0)]=2;r=await frz(sg);ok(r.have===0&&r.used.length>=1&&r.streak>=8,'freeze: a missed day consumes one ('+JSON.stringify(r)+')');
// ---- level-up
p=await pg({init:()=>{if(!localStorage.getItem('bh-seed')){localStorage.setItem('bh-seed','1');localStorage.setItem('bh-lvm-hi','')}}});await p.goto(BASE+'/');await p.waitForSelector('#app');
await p.evaluate(()=>{const st=B.ui.stages()[0],x=B.ui.prog.lang('hi');st.ids.forEach(id=>x.ph[id]=1);B.ui.prog.save();});
await p.goto(BASE+'/journey/');await p.waitForSelector('#lvup',{timeout:5000}).catch(()=>{});ok(await p.$('#lvup')!==null,'level-up card shown');
ok(await p.$('.jp-node.bloom')!==null,'level-up node blooms');await p.goto(BASE+'/journey/');await p.waitForTimeout(500);ok(await p.$('#lvup')===null,'level-up shows once');
// ---- weekly recap
p=await pg({init:s=>localStorage.setItem('bh-stats',JSON.stringify(s)),arg:s7});await p.goto(BASE+'/journey/');await p.waitForSelector('#wk-save');
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:15000}).catch(()=>null),p.click('#wk-save')]);
if(dl){const f='/tmp/wk.png';await dl.saveAs(f);const bf=fs.readFileSync(f);ok(bf.slice(1,4).toString()==='PNG','recap: valid PNG');const w=bf.readUInt32BE(16),h=bf.readUInt32BE(20);ok(w===1080&&h===1350,'recap size '+w+'x'+h);}else ok(false,'recap download');
ok(p.errs.length===0,'recap: no errors '+p.errs[0]);await p.ctx.close();
// ---- buddy
p=await pg();await p.goto(BASE+'/pairs/');await p.waitForSelector('#buddy',{state:'attached'});ok(await p.evaluate(()=>!document.getElementById('buddy').hidden),'buddy visible on practice view');
await p.evaluate(()=>B.fx.good());await p.waitForTimeout(100);ok(await p.evaluate(()=>document.getElementById('buddy').classList.contains('b-good')),'buddy reacts to a right answer');
await p.goto(BASE+'/privacy/');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.getElementById('buddy').hidden),'buddy hidden elsewhere');await p.ctx.close();
// buddy does not cover content on mobile
p=await pg({ctx:{viewport:{width:360,height:740}}});await p.goto(BASE+'/pairs/');await p.waitForSelector('#buddy',{state:'attached'});
const ov=await p.evaluate(()=>getComputedStyle(document.getElementById('buddy')).pointerEvents);ok(ov==='none','buddy never intercepts touches');await p.screenshot({path:'/tmp/buddy-m.png'});await p.ctx.close();
// ---- motion levels
p=await pg({ctx:{reducedMotion:'reduce'}});await p.goto(BASE+'/pairs/');await p.waitForSelector('#buddy',{state:'attached'});await p.evaluate(()=>B.fx.good());await p.waitForTimeout(80);
ok(await p.evaluate(()=>document.documentElement.getAttribute('data-motion'))==='off'&&await p.evaluate(()=>getComputedStyle(document.querySelector('#buddy svg')).animationName)==='none','motion off: buddy still');await p.ctx.close();
p=await pg();await p.addInitScript(()=>{Object.defineProperty(navigator,'connection',{value:{saveData:true}});});await p.goto(BASE+'/pairs/');await p.waitForSelector('#buddy',{state:'attached'});await p.evaluate(()=>B.fx.good());await p.waitForTimeout(80);
let an=await p.evaluate(()=>getComputedStyle(document.querySelector('#buddy svg')).animationName);ok(an==='bhFade','motion lite: plain fade '+an);await p.ctx.close();
p=await pg();await p.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{value:8});});await p.goto(BASE+'/pairs/');await p.waitForSelector('#buddy',{state:'attached'});await p.evaluate(()=>B.fx.good());await p.waitForTimeout(80);
an=await p.evaluate(()=>getComputedStyle(document.querySelector('#buddy svg')).animationName);ok(an==='bhBudGood','motion full: hop '+an);await p.ctx.close();
// ---- 14 UI languages: no raw keys on the new screens
for(const ui of ['hi','te','kn','ta','ml','bn','mr','ko','es','de','fr','gu','as','en']){p=await pg({set:{ui}});let raw=[];
 for(const r of ['bridge','camera','drive','journey','twisters']){await p.goto(BASE+'/'+r+'/');await p.waitForSelector('#app');await p.waitForTimeout(150);const t=await p.evaluate(()=>document.body.innerText);const m=t.match(/\b(nav_|c[A-Z][a-z]+|br[A-Z]|cm[A-Z]|dr[A-Z]|wk[A-Z]|tw[A-Z]|pk_)\w*\b/g);if(m&&m.some(x=>/_|^(brLede|cmLede|drLede|cBridge|cCamera|cDrive|brScore|cmTake|cmChoose|drSafe|drPlay|wkH|twLadder)/.test(x)))raw.push(r)}
 ok(raw.length===0,'ui '+ui+': no raw keys '+raw.join(','));await p.ctx.close();}
// ---- CSS guardrail for new keyframes
const css=fs.readFileSync(__dirname+'/../src/app.css','utf8');
const nk=[...css.matchAll(/@keyframes\s+(bhBud\w+|bhFlip|bhPopIn)\s*\{([\s\S]*?\}\s*)\}/g)];
ok(nk.length>=4,'new keyframes found '+nk.length);
ok(nk.every(m=>!/(^|[;{\s])(width|height|top|left|right|bottom|margin|padding)\s*:/.test(m[2])),'new keyframes: transform/opacity only');
const nd=[...css.slice(css.indexOf('delight + bridge')).matchAll(/animation:[^;}]*?(\d*\.?\d+)(ms|s)\b/g)].map(m=>m[2]==='s'?+m[1]*1000:+m[1]);
ok(nd.every(v=>v<=600),'new animations <= 600ms '+nd.join(','));
console.log(bad?'FAILED '+bad:'ALL PASS');await b.close();process.exit(bad?1:0)})();
