const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
let bad=0;function ok(c,m){console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;}
const BASE='http://localhost:8766',root=path.join(__dirname,'..','..');
const routes=['/','/phrases/','/say/','/read/','/watch/','/words/','/review/','/scripts/','/today/','/talk/','/privacy/','/stories/','/write/','/pairs/','/manage/','/kids/','/proverbs/','/twisters/','/journey/','/bridge/','/camera/','/drive/','/audio/','/roleplay/','/tales/','/grammar/','/survival/','/build/','/nonexistent-page/'];
(async()=>{
// static checks on source
const src=fs.readdirSync(__dirname+'/../src').filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n');
ok(!/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|document\.write\(|\beval\(|new Function\(/.test(src),'source: no innerHTML/eval/document.write/new Function');
ok(!/on(click|error|load)=["']/.test(src),'source: no inline event-handler strings');
const html=fs.readFileSync(root+'/index.html','utf8');
ok(/Content-Security-Policy/.test(html)&&/object-src 'none'/.test(html)&&/script-src 'self' 'wasm-unsafe-eval' 'sha256-/.test(html)&&!/[^-]unsafe-eval/.test(html)&&!/script-src[^;]*unsafe-inline/.test(html),'CSP: script-src self + hash, no unsafe-eval, no unsafe-inline scripts');
ok(/connect-src 'self'/.test(html)&&/form-action 'none'/.test(html)&&/base-uri 'self'/.test(html),'CSP: connect-src self, form-action none, base-uri self');
for(const f of ['index.html','404.html','audio/index.html','journey/index.html']){const t=fs.readFileSync(root+'/'+f,'utf8');ok(/Content-Security-Policy/.test(t),'CSP present in '+f);}
const ext=[...src.matchAll(/target:\s*'_blank'[^}]*/g)].map(m=>m[0]);ok(ext.every(x=>/noopener/.test(x)),'every target=_blank link has noopener');
ok(!/https?:\/\/[^'"]*\.(js|css)\b/.test(fs.readFileSync(root+'/index.html','utf8').replace(/schema\.org/g,'')),'no third-party scripts or styles');
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1000,height:800}});await ctx.addInitScript(()=>{localStorage.setItem('bh-tour','1');localStorage.setItem('bh-tours','1');window.__xss=0;});
const p=await ctx.newPage();const viol=[],errs=[],ext2=[];
p.on('console',m=>{if(/Content Security Policy|Refused to/i.test(m.text()))viol.push(m.text().slice(0,160));});p.on('pageerror',e=>errs.push(e.message));
p.on('request',r=>{const u=new URL(r.url());if(!/^(data|blob):/.test(r.url())&&u.hostname!=='localhost')ext2.push(r.url());});
p.on('dialog',d=>{errs.push('DIALOG '+d.message());d.dismiss();});
for(const r of routes){await p.goto(BASE+r);await p.waitForTimeout(250);}
ok(viol.length===0,'CSP: no violations across '+routes.length+' routes '+viol[0]);
ok(errs.length===0,'no page errors or dialogs '+errs[0]);
ok(ext2.length===0,'no network request leaves the origin '+ext2[0]);
// XSS payloads through every input path
const PAY='<img src=x onerror="window.__xss=1"><script>window.__xss=1</script>"\'><svg onload="window.__xss=1">';
await p.goto(BASE+'/words/');await p.waitForSelector('#app');
const bk=JSON.stringify({app:'bhasha',words:[{w:PAY,lang:'hi',m:PAY,c:PAY,n:PAY,st:1},{w:'__proto__',lang:'hi','__proto__':{polluted:1}},{w:'x',lang:'zz<script>'},'str',null,{w:'ok',lang:'hi',iv:'NaN',due:'x'}],stats:{'2026-01-01':3,'bad':9,'2026-01-02':'x'},settings:{ui:'en',focus:'hi','__proto__':{polluted:1},kids:true},lesson:{'__proto__':{polluted:1}}});
await p.goto(BASE+'/privacy/');await p.waitForSelector('#app');
fs.writeFileSync('/tmp/bk.json',bk);const inp=await p.evaluateHandle(()=>null);
await p.evaluate(()=>{});
// use the real file chooser through the page's own input
await p.waitForSelector('#pv-import');const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),p.click('#pv-import')]);if(fc){await fc.setFiles('/tmp/bk.json');await p.waitForTimeout(1800);}
ok(!!fc,'backup import opened a file chooser');
await p.waitForSelector('#app');
const st=await p.evaluate(()=>({w:JSON.parse(localStorage.getItem('bh-words')||'[]'),s:JSON.parse(localStorage.getItem('bh-stats')||'{}'),p:({}).polluted,set:JSON.parse(localStorage.getItem('bh-set')||'{}')}));
ok(st.p===undefined&&Object.prototype.polluted===undefined,'import: no prototype pollution');
ok(st.w.length===3&&st.w.every(x=>/^[a-z]{2,3}$/.test(x.lang)),'import: junk word rows and bad language codes dropped (' +st.w.length+' kept)');
ok(Object.keys(st.s).join()==='2026-01-01','import: only valid stats keys/values kept');
ok(st.w.every(x=>typeof x.iv==='undefined'||typeof x.iv==='number')&&st.w.every(x=>typeof x.due==='undefined'||typeof x.due==='number'),'import: numeric fields forced to numbers');
// render the hostile words everywhere they can show
for(const r of ['/words/','/review/','/manage/','/today/','/']){await p.goto(BASE+r);await p.waitForTimeout(500);}
ok(await p.evaluate(()=>window.__xss)===0,'XSS: hostile word text never executed');
ok(await p.evaluate(()=>document.querySelectorAll('img[src="x"], svg[onload]').length)===0,'XSS: no injected elements in the DOM');
// query-string payloads
for(const q of ['/audio/?stage=<img src=x onerror=window.__xss=1>&go=1','/roleplay/?r="><script>window.__xss=1</script>','/tales/?s=%3Cimg%20src%3Dx%20onerror%3Dwindow.__xss%3D1%3E','/?utm=<svg/onload=window.__xss=1>','/build/#<img src=x onerror=window.__xss=1>']){await p.goto(BASE+q);await p.waitForTimeout(400);}
ok(await p.evaluate(()=>window.__xss)===0,'XSS: query-string and hash payloads ignored');
// CSP really blocks an injected inline script
const blocked=await p.evaluate(()=>new Promise(res=>{document.addEventListener('securitypolicyviolation',()=>res(true),{once:true});const s=document.createElement('script');s.textContent='window.__xss=2';document.body.appendChild(s);setTimeout(()=>res(false),500);}));
ok(blocked&&await p.evaluate(()=>window.__xss)===0,'CSP: an injected inline script is blocked');
// storage tampering must not break the app
const c2=await b.newContext();await c2.addInitScript(()=>{localStorage.setItem('bh-tour','1');for(const k of ['bh-set','bh-words','bh-stats','bh-prog','bh-ms2','bh-lesson'])localStorage.setItem(k,'{"__proto__":{"x":1}, broken');});
const q=await c2.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));for(const r of ['/','/journey/','/words/','/audio/','/review/']){await q.goto(BASE+r);await q.waitForTimeout(300);}
ok(e2.length===0&&await q.$('#app')!==null,'corrupted localStorage: app still loads on 5 routes '+e2[0]);
await b.close();console.log(bad?'FAILED '+bad:'ALL PASS');process.exit(bad?1:0);})();
