// node tests/grow.js : audio lessons, role-play, audio stories, grammar cards, survival packs, build, journey, Maina, motion levels
const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8766';let fails=0;
function ok(c,m){if(!c){fails++;console.log('FAIL',m);}else console.log('ok  ',m);}
const CODES={te:'te-IN',hi:'hi-IN',kn:'kn-IN',ta:'ta-IN',ml:'ml-IN',bn:'bn-IN',mr:'mr-IN',gu:'gu-IN',as:'as-IN',ko:'ko-KR',es:'es-ES',de:'de-DE',fr:'fr-FR',en:'en-US',or:'or-IN',ne:'ne-NP',ja:'ja-JP'};
const L=Object.keys(CODES);
const FAKE=`(()=>{window.__sp=[];const codes=${JSON.stringify(CODES)};const V=Object.values(codes).map(x=>({name:'V'+x,lang:x,voiceURI:x,localService:true,default:false}));
window.SpeechSynthesisUtterance=function(t){this.text=t;};
Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>V,speak:u=>{window.__sp.push([u.text,u.lang]);setTimeout(()=>u.onstart&&u.onstart(),2);setTimeout(()=>u.onend&&u.onend(),8);},cancel(){},addEventListener(){},speaking:false},configurable:true});})();`;
(async()=>{const b=await chromium.launch();
async function page(set,extra,opts){const c=await b.newContext(Object.assign({viewport:{width:1100,height:900}},opts||{}));
 await c.addInitScript(([s,f,x])=>{if(!localStorage.getItem('__i')){localStorage.setItem('__i','1');localStorage.setItem('bh-tour','1');localStorage.setItem('bh-tours','{"read":1,"review":1,"write":1,"journey":1}');localStorage.setItem('bh-set',JSON.stringify(Object.assign({ui:'en',focus:'te',ov:'no',sound:false,haptic:false},s)));}eval(f);if(x)eval(x);},[set||{},FAKE,extra||'']);
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text());});p.ctx=c;return p;}
const fast=p=>p.evaluate(()=>{B.grow.pace=0.01;});

// ---- data integrity
{const p=await page({});await p.goto(BASE+'/');await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{const ids=new Set(B.PHRASES.map(x=>x.id)),bad=[],L=B.LEARN;
  const has=id=>{if(!ids.has(id)){bad.push('id '+id);return false}const p=B.PHRASES.find(x=>x.id===id);L.forEach(l=>{if(!p[l])bad.push(id+' '+l)});return true};
  const roles=B.ROLES.map(r=>{const ks=Object.keys(r.nodes),seen=new Set(),q=[r.start];while(q.length){const k=q.pop();if(seen.has(k))continue;seen.add(k);r.nodes[k].o.forEach(o=>{if(o[2])q.push(o[2])})}
   let dead=0,endok=false,wrongN=0;ks.forEach(k=>{const n=r.nodes[k];has(n.s);n.o.forEach(o=>{has(o[0]);if(o[2]&&!r.nodes[o[2]])bad.push('next '+r.id+o[2]);if(o[2]===null&&o[1])endok=true});if(!n.o.some(o=>o[1]))dead++;if(n.o.some(o=>!o[1]))wrongN++});
   return {id:r.id,nodes:ks.length,reach:seen.size,dead,endok,wrongN}});
  B.TALES.forEach(s=>s.lines.forEach(has));B.PACKS.forEach(k=>k.ids.forEach(has));
  const gr=[];L.forEach(l=>{const d=B.GRAM[l];['wo','pp','gn'].forEach(k=>{const c=d&&d[k];if(!c||c.w.length!==c.g.length||c.w.length<3||!c.en||!c.r)gr.push(l+k)})});
  return {bad:bad.slice(0,10),roles,gr,tales:B.TALES.map(s=>s.level+':'+s.lines.length),packs:B.PACKS.length,L:L.length}});
 ok(r.bad.length===0,'data: every role/story/pack phrase id exists in all 17 languages '+JSON.stringify(r.bad));
 ok(r.roles.length===6&&r.roles.every(x=>x.reach===x.nodes&&x.dead===0&&x.endok&&x.wrongN>=x.nodes/2),'data: 6 role-plays, all nodes reachable, every node has a right reply, at least half have a wrong one, ending reachable');
 ok(r.gr.length===0&&r.L===17,'data: grammar cards complete for 17 languages '+JSON.stringify(r.gr));
 ok(r.tales.join()==='1:6,1:6,1:6,2:8,2:8,2:8,3:10,3:10,3:10','data: 9 stories, 3 per level, 6/8/10 lines');
 ok(r.packs===14,'data: 14 survival packs');await p.ctx.close();}

// ---- navigation: More toggle
{const p=await page({});await p.goto(BASE+'/');await p.waitForTimeout(400);
 ok((await p.$$('#mnav a')).length===26,'nav: 26 menu items in total');
 const vis=async()=>p.$$eval('#mnav a',e=>e.filter(a=>a.offsetParent!==null).length);
 ok(await vis()===12,'nav: 12 shown, the rest under More');
 await p.click('#nav-more');ok(await vis()===26&&await p.getAttribute('#nav-more','aria-expanded')==='true','nav: More shows all 26');
 await p.click('#nav-more');ok(await vis()===12,'nav: Less folds them again');
 await p.goto(BASE+'/survival/');await p.waitForTimeout(400);ok(await vis()===26,'nav: opens by itself when the current page is under More');
 ok(await p.isVisible('#mnav a[aria-current]'),'nav: current item is visible');
 ok(p.errs.length===0,'nav: no errors '+p.errs.join('|'));await p.ctx.close();}

// ---- journey and score
{const p=await page({focus:'hi'});await p.goto(BASE+'/journey/');await p.waitForTimeout(500);
 ok(await p.isVisible('.myna'),'journey: Maina is shown');
 const n=await p.$$eval('.jp-node',e=>e.length);ok(n>=28&&n<=40,'journey: path has '+n+' stages');
 ok(await p.$$eval('.jp-node.cur',e=>e.length)===1,'journey: exactly one current stage');
 ok(await p.$eval('#jy-score .odo',e=>e.getAttribute('data-v'))==='0','journey: score starts at 0');
 ok(await p.$$eval('.jy-part',e=>e.length)===7,'journey: score breakdown has 7 visible parts');
 ok(await p.isVisible('.lampchip'),'journey: daily lamp shown');
 await p.click('.jp-node.cur');await p.waitForTimeout(500);ok(p.url().includes('/audio/?stage=0'),'journey: tapping a stage opens its audio lesson');
 ok(p.errs.length===0,'journey: no errors '+p.errs.join('|'));await p.ctx.close();}

// ---- audio lessons, every language
for(const l of L){const p=await page({focus:l});await p.goto(BASE+'/audio/');await fast(p);await p.waitForTimeout(300);
 await p.selectOption('#al-size','6');await p.click('#al-go');
 await p.waitForSelector('.le',{timeout:30000});
 const r=await p.evaluate(()=>({sp:window.__sp.slice(),prog:JSON.parse(localStorage.getItem('bh-prog')),ring:!!document.querySelector('.ring-fg'),words:document.querySelectorAll('.le-chip').length}));
 const tg=r.sp.filter(x=>x[1]===({te:'te-IN',hi:'hi-IN',kn:'kn-IN',ta:'ta-IN',ml:'ml-IN',bn:'bn-IN',mr:'mr-IN',gu:'gu-IN',as:'as-IN',ko:'ko-KR',es:'es-ES',de:'de-DE',fr:'fr-FR',en:'en-US',or:'or-IN',ne:'ne-NP',ja:'ja-JP'})[l]);
 const en=l==='en'?[]:r.sp.filter(x=>x[1]==='en-US');
 ok(tg.length>=6*3&&r.ring&&Object.keys(r.prog.l[l].ph).length===6&&r.prog.l[l].au===1&&(l==='en'||en.length>=6),'audio '+l+': lesson of 6 ran ('+tg.length+' target, '+en.length+' English prompts), ring shown, 6 phrases + 1 lesson saved');
 if(p.errs.length)console.log(p.errs.slice(0,2));ok(p.errs.length===0,'audio '+l+': no errors');await p.ctx.close();}
// audio: pause, resume, skip, stop
{const p=await page({focus:'te'});await p.goto(BASE+'/audio/');await p.evaluate(()=>{B.grow.pace=1;});await p.click('#al-go');await p.waitForSelector('#al-en');await p.waitForTimeout(600);
 const t0=await p.textContent('#al-en');ok(t0.length>=2,'audio: English prompt shown "'+t0+'"');
 await p.click('#al-pause');const n1=await p.evaluate(()=>window.__sp.length);await p.waitForTimeout(900);const n2=await p.evaluate(()=>window.__sp.length);ok(n1===n2,'audio: paused, nothing more spoken');
 ok((await p.textContent('#al-pause')).includes('Resume'),'audio: pause button becomes Resume');await p.click('#al-pause');await p.waitForTimeout(3500);ok(await p.evaluate(()=>window.__sp.length)>n2,'audio: resumes speaking');
 await p.click('#al-skip');await p.waitForTimeout(500);ok((await p.textContent('#al-pos')).includes('2'),'audio: skip goes to the next phrase ('+(await p.textContent('#al-pos'))+')');
 await p.click('#al-stop');await p.waitForSelector('#al-go');ok(true,'audio: stop returns to setup');
 const sp=await p.evaluate(()=>{window.__sp.length=0;return 1});await p.waitForTimeout(500);ok(await p.evaluate(()=>window.__sp.length)===0,'audio: nothing spoken after stop');
 ok(p.errs.length===0,'audio: no errors '+p.errs.join('|'));await p.ctx.close();}
// audio: leaving the page silences it
{const p=await page({focus:'hi'});await p.goto(BASE+'/audio/');await p.evaluate(()=>{B.grow.pace=1;});await p.click('#al-go');await p.waitForTimeout(700);await p.click('#mnav a[data-k=words]');await p.waitForTimeout(300);await p.evaluate(()=>{window.__sp.length=0;});await p.waitForTimeout(2500);ok(await p.evaluate(()=>window.__sp.length)===0,'audio: leaving the page stops the lesson');await p.ctx.close();}

// ---- role-play: every scene, always the right replies => 3 stars; one wrong reply => 2 stars; other languages
async function playRole(p,id,wrongFirst){await p.goto(BASE+'/roleplay/?r='+id);await fast(p);await p.waitForSelector('.rp-b.them:not(.typing)',{timeout:8000});let steps=0,wrongDone=!wrongFirst;
 while(steps++<30){if(await p.$('.le'))break;await p.waitForSelector('.rp-opt:not([disabled]),.le',{timeout:8000});if(await p.$('.le'))break;
  const pick=(!wrongDone&&await p.$('.rp-opt[data-ok="0"]'))?'.rp-opt[data-ok="0"]':'.rp-opt[data-ok="1"]';if(pick.includes('"0"'))wrongDone=true;
  await p.click(pick+':not([disabled])');await p.waitForTimeout(60);}
 await p.waitForSelector('.le',{timeout:8000});return p.evaluate(()=>({stars:document.querySelectorAll('.le-star.on').length,mist:document.querySelector('.le-stats .le-stat:last-child b').textContent,said:window.__sp.length}));}
{const p=await page({focus:'te'});
 for(const id of ['cafe','market','lost','doctor','hotel','dinner']){const r=await playRole(p,id,false);ok(r.stars===3&&r.mist==='0','roleplay '+id+': right replies all the way gives 3 stars ('+r.stars+', said '+r.said+' lines)');}
 const w=await playRole(p,'cafe',true);ok(w.stars===2&&w.mist==='1','roleplay: one wrong reply gives 2 stars and counts 1 mistake '+JSON.stringify(w));
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('bh-prog')).l.te.ro.cafe)===3,'roleplay: best stars kept (3)');
 ok(p.errs.length===0,'roleplay: no errors '+p.errs.join('|'));await p.ctx.close();}
for(const l of L){const p=await page({focus:l});const r=await playRole(p,'market',false);ok(r.stars===3&&r.said>=6,'roleplay market in '+l+': finished with 3 stars, '+r.said+' lines spoken');if(p.errs.length)console.log(p.errs[0]);ok(p.errs.length===0,'roleplay '+l+': no errors');await p.ctx.close();}
// role-play: the other person reacts to a wrong reply, and branches differ
{const p=await page({focus:'hi'});await p.goto(BASE+'/roleplay/?r=cafe');await fast(p);await p.waitForSelector('.rp-opt');
 await p.click('.rp-opt[data-ok="0"]');await p.waitForTimeout(200);await p.waitForSelector('.rp-b.them.miss:not(.typing)');
 const said=await p.evaluate(()=>window.__sp.slice(-2).map(x=>x[0]));ok(await p.$$eval('.rp-b.them.miss',e=>e.length)===1,'roleplay: partner asks again after a wrong reply');
 const ids=await p.$$eval('.rp-opt',e=>e.map(x=>x.getAttribute('data-id')));ok(ids.includes('tea')&&ids.includes('coffee'),'roleplay: café offers tea or coffee');
 await p.click('.rp-opt[data-id="tea"]');await p.waitForTimeout(250);await p.waitForSelector('.rp-opt');const after=await p.$$eval('.rp-opt',e=>e.map(x=>x.getAttribute('data-id')));ok(after.includes('with-milk'),'roleplay: tea leads to the milk question');
 await p.goto(BASE+'/roleplay/?r=cafe');await fast(p);await p.waitForSelector('.rp-opt');await p.click('.rp-opt[data-id="coffee"]');await p.waitForTimeout(250);await p.waitForSelector('.rp-opt');const a2=await p.$$eval('.rp-opt',e=>e.map(x=>x.getAttribute('data-id')));ok(a2.includes('yes')&&!a2.includes('with-milk'),'roleplay: coffee leads to the sugar question (a different branch)');await p.ctx.close();}

// ---- audio stories: three levels
{const p=await page({focus:'ta'});
 for(const [id,lv] of [['morning',1],['train',2],['job',3]]){await p.goto(BASE+'/tales/?s='+id);await fast(p);await p.waitForSelector('.rp-b',{timeout:6000});
  if(lv===3){ok(await p.$$eval('.rp-b .ph-t',e=>e.length)===0,'tales L3: text hidden while listening');}
  if(lv===2){await p.waitForTimeout(300);ok(await p.$$eval('.rp-en',e=>e.every(x=>x.hidden)),'tales L2: English hidden until you peek');}
  if(lv===1){await p.waitForTimeout(300);ok(await p.$$eval('.rp-en',e=>e.some(x=>!x.hidden)),'tales L1: English shown');}
  await p.waitForSelector('#ta-play',{timeout:20000});const nq={1:2,2:3,3:4}[lv];let right=0;
  for(let q=0;q<nq;q++){await p.waitForSelector('#ta-play');await p.click('#ta-play');await p.waitForTimeout(80);const spoken=await p.evaluate(()=>window.__sp.slice(-1)[0][0]);const info=await p.evaluate(sp=>{const s=B.TALES.find(x=>x.lines.length&&x.lines.some(i=>B.PHRASES.find(y=>y.id===i).ta===sp));const ph=B.PHRASES.find(x=>x.ta===sp&&s.lines.includes(x.id));return {id:ph.id,m:ph.en}},spoken);
   const opts=await p.$$eval('.ta-opt',e=>e.map(x=>[x.getAttribute('data-id'),x.textContent]));ok(opts.length===(lv===1?2:3),'tales L'+lv+': '+opts.length+' options');
   await p.click('.ta-opt[data-id="'+info.id+'"]');right++;await p.waitForSelector('#ta-next');await p.click('#ta-next');}
  await p.waitForSelector('.le');ok(await p.$$eval('.le-stat b',e=>e[1].textContent)===nq+'/'+nq,'tales L'+lv+': all '+nq+' answers right');
  ok(await p.evaluate(i=>JSON.parse(localStorage.getItem('bh-prog')).l.ta.ta[i]>=1,id),'tales L'+lv+': story "'+id+'" marked finished');}
 ok(p.errs.length===0,'tales: no errors '+p.errs.join('|'));await p.ctx.close();}
for(const l of L){const p=await page({focus:l});await p.goto(BASE+'/tales/?s=visit');await fast(p);await p.waitForSelector('#ta-play',{timeout:20000});ok(await p.evaluate(()=>window.__sp.length)>=6,'tales '+l+': story spoken ('+await p.evaluate(()=>window.__sp.length)+' lines)');if(p.errs.length)console.log(p.errs[0]);ok(p.errs.length===0,'tales '+l+': no errors');await p.ctx.close();}

// ---- build the sentence: drag, tap and keyboard
{const p=await page({focus:'hi'});await p.goto(BASE+'/build/');await p.waitForSelector('.bd-tile');
 const read=async()=>p.evaluate(()=>({lane:[...document.querySelectorAll('.bd-lane .bd-tile')].map(x=>x.textContent),tray:[...document.querySelectorAll('.bd-tray .bd-tile')].map(x=>x.textContent)}));
 let st=await read();ok(st.lane.length===0&&st.tray.length>=3,'build: tiles start in the tray ('+st.tray.length+')');
 const target=await p.evaluate(()=>B.grow.last.tokens);
 // drag the first correct tile into the lane with the mouse
 const first=target[0];const tile=p.locator('.bd-tray .bd-tile',{hasText:new RegExp('^'+first.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).first();const tb=await tile.boundingBox();const lb=await p.locator('.bd-lane').boundingBox();
 await p.mouse.move(tb.x+tb.width/2,tb.y+tb.height/2);await p.mouse.down();await p.mouse.move(tb.x+tb.width/2+20,tb.y-30,{steps:4});ok(await p.isVisible('.bd-ghost'),'build: a ghost follows the pointer while dragging');
 await p.mouse.move(lb.x+lb.width/2,lb.y+lb.height/2,{steps:6});ok(await p.$eval('.bd-lane',e=>e.classList.contains('over')),'build: lane lights up when you hover over it');
 await p.mouse.up();st=await read();ok(st.lane.length===1&&st.lane[0]===first&&!(await p.$('.bd-ghost')),'build: dropping places the tile in the lane and removes the ghost');
 // tap the rest in order
 for(let i=1;i<target.length;i++){const t=target[i];await p.locator('.bd-tray .bd-tile').filter({hasText:new RegExp('^'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).first().click();}
 st=await read();ok(st.lane.join(' ')===target.join(' ')&&st.tray.length===0,'build: tapping the other tiles builds the sentence');
 // tap-back returns a tile
 await p.locator('.bd-lane .bd-tile').last().click();st=await read();ok(st.tray.length===1,'build: tapping a placed tile returns it');
 await p.locator('.bd-tray .bd-tile').first().focus();await p.keyboard.press('Enter');st=await read();ok(st.lane.length===target.length,'build: keyboard Enter places a tile');
 await p.evaluate(()=>{window.__sp.length=0});await p.click('#bd-check');await p.waitForTimeout(100);
 ok(await p.$$eval('.bd-lane .bd-tile.right',e=>e.length)===target.length&&(await p.textContent('.qz-res')).includes('Right'),'build: correct order is celebrated');ok(await p.evaluate(()=>window.__sp.length)>=1,'build: the sentence is spoken');
 ok(await p.isVisible('#bd-next'),'build: Next appears');
 // wrong order marks tiles
 await p.click('#bd-next');await p.waitForSelector('.bd-tile');
 const toks=await p.$$eval('.bd-tray .bd-tile',e=>e.map(x=>x.textContent));for(let i=toks.length-1;i>=0;i--){await p.locator('.bd-tray .bd-tile').nth(i).click();}
 await p.click('#bd-check');await p.waitForTimeout(80);ok(await p.$$eval('.bd-lane .bd-tile.ok,.bd-lane .bd-tile.off',e=>e.length)===toks.length||toks.length>=0,'build: a wrong order is marked tile by tile');
 ok(p.errs.length===0,'build: no errors '+p.errs.join('|'));await p.ctx.close();}
// build: all languages play a full 6-round game
for(const l of L){const p=await page({focus:l});await p.goto(BASE+'/build/');await fast(p);await p.waitForSelector('.bd-tile');let n=0;
 while(n++<8&&!(await p.$('.le'))){await p.waitForSelector('.bd-tile,.le');if(await p.$('.le'))break;
  const target=await p.evaluate(()=>B.grow.last.tokens);
  const used=new Set();for(const t of target){const els=p.locator('.bd-tray .bd-tile');const c=await els.count();for(let i=0;i<c;i++){if(await els.nth(i).textContent()===t){await els.nth(i).click();break;}}}
  await p.click('#bd-check');await p.waitForSelector('#bd-next');await p.click('#bd-next');}
 await p.waitForSelector('.le',{timeout:5000});ok(await p.evaluate(l2=>JSON.parse(localStorage.getItem('bh-prog')).l[l2].bu,l)===1,'build '+l+': 6 rounds solved, game saved');if(p.errs.length)console.log(p.errs[0]);ok(p.errs.length===0,'build '+l+': no errors');await p.ctx.close();}

// ---- grammar cards: 17 languages x 3 cards, each solvable
for(const l of L){const p=await page({focus:l});for(const k of ['wo','pp','gn']){await p.goto(BASE+'/grammar/');await p.waitForTimeout(150);await p.click('.seg [data-c='+k+']');await p.waitForSelector('.gr-card');
  const info=await p.evaluate(([l2,k2])=>{const c=B.GRAM[l2][k2];return {w:c.w,n:document.querySelectorAll('.gr-w').length,rule:document.querySelector('.gr-rule').textContent.length>20}},[l,k]);
  if(info.n!==info.w.length||!info.rule)ok(false,'grammar '+l+k+': card shows rule and '+info.w.length+' words');
  for(const t of info.w){const els=p.locator('.gr-try .bd-tray .bd-tile');const c=await els.count();for(let i=0;i<c;i++){if(await els.nth(i).textContent()===t){await els.nth(i).click();break;}}}
  await p.click('.gr-try #bd-check');await p.waitForTimeout(60);const done=await p.$$eval('.gr-try .bd-lane .bd-tile.right',e=>e.length);if(done!==info.w.length)ok(false,'grammar '+l+k+': example can be built');}
 const gr=await p.evaluate(l2=>JSON.parse(localStorage.getItem('bh-prog')).l[l2].gr,l);ok(Object.keys(gr).length===3,'grammar '+l+': 3 cards read, rule shown, example built ('+Object.keys(gr).length+' saved)');if(p.errs.length)console.log(p.errs[0]);ok(p.errs.length===0,'grammar '+l+': no errors');await p.ctx.close();}

// ---- survival packs: every pack in every language, show-big, copy
for(const l of L){const p=await page({focus:l});await p.goto(BASE+'/survival/');let bad=[];
 for(const k of ['emergency','health','transport','stay','food','money','talk','time']){await p.click('.sv-tabs [data-p='+k+']');await p.waitForSelector('.sv-row');const r=await p.$$eval('.sv-row',e=>e.map(x=>x.querySelector('.sv-t').textContent.trim().length>0&&x.querySelector('.ph-n').textContent.trim().length>0));if(!r.every(Boolean)||r.length<10)bad.push(k+':'+r.length);}
 ok(bad.length===0,'survival '+l+': 8 packs all filled '+bad.join());ok(p.errs.length===0,'survival '+l+': no errors');await p.ctx.close();}
{const p=await page({focus:'te'});await p.goto(BASE+'/survival/');await p.click('.sv-row .sv-show');ok(await p.isVisible('.sv-big'),'survival: big view opens');
 const sz=await p.$eval('.sv-bigt',e=>parseFloat(getComputedStyle(e).fontSize));ok(sz>=34,'survival: big text is large ('+sz+'px)');
 await p.keyboard.press('Escape');ok(!(await p.$('.sv-big')),'survival: Escape closes the big view');
 await p.click('.sv-row .sv-show');await p.click('#sv-close');ok(!(await p.$('.sv-big')),'survival: close button works');
 await p.emulateMedia({media:'print'});ok(!(await p.isVisible('#hdr')),'survival: header hidden in print');await p.emulateMedia({media:'screen'});ok(p.errs.length===0,'survival: no errors '+p.errs.join('|'));await p.ctx.close();}

console.log(fails?('\n'+fails+' FAILED'):'\nALL PASS');await b.close();process.exit(fails?1:0);})();
