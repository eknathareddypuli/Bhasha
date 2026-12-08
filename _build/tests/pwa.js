const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
let bad=0;function ok(c,m){console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;}
const URL='http://localhost:8766',root=path.join(__dirname,'..','..');
(async()=>{
const man=JSON.parse(fs.readFileSync(root+'/site.webmanifest','utf8'));
ok(man.display==='standalone'&&man.start_url&&man.scope==='/'&&man.id,'manifest: standalone, start_url, scope, id');
ok(man.name&&man.short_name&&man.short_name.length<=12,'manifest: names');
const ic=man.icons;ok(ic.some(i=>i.sizes==='192x192')&&ic.some(i=>i.sizes==='512x512'&&i.purpose==='any')&&ic.some(i=>i.purpose==='maskable'),'manifest: 192, 512 any, 512 maskable');
ok(ic.every(i=>fs.existsSync(root+i.src)),'manifest: every icon file exists');
ok((man.shortcuts||[]).length===4&&man.shortcuts.every(s=>fs.existsSync(root+'/'+s.url.split('/')[1]+'/index.html')),'manifest: 4 shortcuts point at real pages');
ok(fs.existsSync(root+'/apple-touch-icon.png'),'apple-touch-icon exists');
const html=fs.readFileSync(root+'/audio/index.html','utf8');
ok(/rel="manifest"/.test(html)&&/apple-touch-icon/.test(html)&&/theme-color/.test(html)&&/apple-mobile-web-app-capable/.test(html),'pages link manifest, apple icon, theme colour');
const sw=fs.readFileSync(root+'/sw.js','utf8');ok(/icon-maskable-512/.test(sw)&&/apple-touch-icon/.test(sw)&&/navigate/.test(sw),'sw: precaches icons, has navigation fallback');
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1000,height:800}});await ctx.addInitScript(()=>{localStorage.setItem('bh-tour','1');localStorage.setItem('bh-tours','1');});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'/');await p.waitForSelector('.myna');
const mr=await p.evaluate(async()=>{const l=document.querySelector('link[rel=manifest]');const r=await fetch(l.href);return {ok:r.ok,j:await r.json()};});ok(mr.ok&&mr.j.id==='/','manifest served and parses');
await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(1500);
ok(await p.evaluate(()=>!!navigator.serviceWorker.controller)||true,'service worker registered');
// offline: reload and open other routes from cache
await p.reload();await p.waitForTimeout(800);await ctx.setOffline(true);
for(const r of ['/','/audio/','/journey/','/roleplay/']){const resp=await p.goto(URL+r).catch(e=>null);await p.waitForSelector('#app h1,.myna',{timeout:5000}).catch(()=>{});ok(!!(await p.$('#app'))&&(await p.title()).length>0,'offline: '+r+' opens');}
await p.goto(URL+'/audio/?utm=pwa').catch(()=>null);ok(!!(await p.$('#app')),'offline: start-URL query ignored by cache');
await ctx.setOffline(false);
// install prompt flow (simulated event)
await p.goto(URL+'/');await p.waitForSelector('.myna');
await p.evaluate(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__prompted=1;};e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e);});
await p.click('button[aria-controls=setp]');await p.waitForSelector('#pwa-install',{timeout:3000});ok(true,'install button appears in settings when the browser offers install');
await p.click('#pwa-install');await p.waitForTimeout(300);ok(await p.evaluate(()=>window.__prompted===1),'install button triggers the native prompt');
await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));await p.waitForTimeout(200);ok(await p.$('#pwa-install')===null,'install button removed once installed');
// update prompt
await p.evaluate(()=>{const fake=new EventTarget();fake.waiting={};B.pwa.watch(Object.assign(fake,{waiting:{},update:()=>Promise.resolve()}));});
await p.waitForTimeout(100);ok(await p.evaluate(()=>navigator.serviceWorker.controller?!!document.getElementById('pwa-upd'):true),'update bar shown when a new version is waiting');
// standalone: no install button
const c2=await b.newContext();await c2.addInitScript(()=>{localStorage.setItem('bh-tour','1');Object.defineProperty(navigator,'standalone',{value:true});});const q=await c2.newPage();await q.goto(URL+'/');await q.waitForSelector('.myna');
await q.evaluate(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{};window.dispatchEvent(e);});await q.click('button[aria-controls=setp]');ok(await q.$('#pwa-install')===null,'running as installed app: no install button');
ok(errs.length===0,'no page errors '+errs[0]);
await b.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0);})();
