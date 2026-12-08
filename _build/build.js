// Bhasha build: cd _build && node build.js  -> writes the site into the repo root (parent folder)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SRC = path.join(__dirname, 'src'), OUT = path.resolve(process.env.BHASHA_OUT || path.join(__dirname, '..'));
const BASE = process.env.BHASHA_BASE || 'https://bhasha.eknathalabs.com';
const FILES = ['core', 'data', 'ui', 'fx', 'pron', 'speech', 'i18n', 'phrases2', 'phrases3', 'phrases4', 'v-read', 'v-say', 'v-today', 'v-talk', 'fundata', 'fundata2', 'alts', 'pairs', 'fun', 'v-privacy', 'v-watch', 'v-words', 'v-listen', 'v-write', 'v-learn', 'learn2', 'v-learn2', 'mascot', 'grow', 'more', 'stories2', 'v-grow', 'v-grow2', 'v-more', 'tour', 'motion', 'motion2', 'delight', 'pwa', 'app'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MARK = fs.readFileSync(path.join(__dirname, 'icons', 'icon.svg'), 'utf8').match(/d="(M29\.2[^"]+)"/)[1];
const ROUTES = [
  ['', 'Bhasha', 'Learn spoken languages from what you watch and read', 'Free language learning tool for Telugu, Hindi, Kannada, Tamil, Malayalam, Bengali, Marathi, Gujarati, Assamese, Korean, Spanish, German, French, English, Odia, Nepali and Japanese. Use your own video, audio or text with clickable words, romanization, read-aloud and spaced repetition. Private and works offline.'],
  ['today', 'Daily lesson', 'A short lesson every day', 'Five new phrases a day with audio, a listening quiz and a recall round using spaced repetition. Runs in your browser; progress stays on your device.'],
  ['talk', 'Conversations', 'Practise real conversations', 'Conversation drills for a restaurant, directions, shopping, the doctor, a hotel and meeting someone. Hear a line, choose your reply, with romanization and audio.'],
  ['kids', 'Kids corner', 'Picture games for children', 'Free picture games for children learning Telugu, Hindi, Kannada, Tamil, Malayalam, Bengali, Marathi, Gujarati, Assamese, Korean, Spanish, German, French, English, Odia, Nepali or Japanese: animals, fruits, colours, body and things, with audio. No accounts, no ads, nothing uploaded.'],
  ['proverbs', 'Proverbs and idioms', 'A saying a day', 'A proverb or idiom of the day in each of seventeen languages, with its meaning, romanization and audio.'],
  ['twisters', 'Tongue twisters', 'Train your mouth', 'Tongue twisters in seventeen languages with slow, normal and fast audio, and a microphone practice that stays on your device.'],
  ['say', 'Say it', 'Type English, hear it in another language', 'Type an English sentence and get it in Telugu, Hindi, Kannada, Tamil, Malayalam, Bengali, Marathi, Gujarati, Assamese, Korean, Spanish, German, French, English, Odia, Nepali or Japanese, with romanization and a voice. Runs on your device.'],
  ['watch', 'Watch', 'Watch with two subtitle lines', 'Play your own video or audio with a subtitle file. Dual subtitles, clickable words, line repeat, slow speed, pause after each line and shadowing practice, plus suggested videos to learn from. Nothing is uploaded.'],
  ['read', 'Read', 'Read any text with tappable words', 'Paste or open text in Telugu, Hindi, Kannada, Tamil, Malayalam or other languages. Tap a word to hear it, see romanization and save it. Read aloud with sentence highlight.'],
  ['words', 'My words', 'Your saved words', 'Your saved vocabulary, stored only in your browser. Export to CSV, Anki or a backup file and import it back.'],
  ['review', 'Review', 'Spaced repetition review', 'Flashcards with spaced repetition: word to meaning, meaning to word, listening and fill-the-gap.'],
  ['scripts', 'Scripts', 'Learn the scripts', 'Telugu, Hindi, Kannada, Tamil, Malayalam, Bengali, Marathi, Gujarati, Assamese, Odia, Nepali, Korean and Japanese letters, vowel signs and digits with audio, a quick quiz and tracing practice.'],
  ['stories', 'Story mode', 'Short stories from real phrases', 'Short stories made of everyday phrases in seventeen languages: listen, tap a line for its meaning, then answer a few questions.'],
  ['write', 'Write it', 'Type instead of tapping', 'Output practice: type the translation, type what you hear, or fill in the missing word. Script, romanization and polite or casual alternatives all count.'],
  ['pairs', 'Sound pairs', 'Minimal-pair listening', 'Hear one word and pick which of two similar-sounding words it was. Train your ear for sounds that are easy to confuse.'],
  ['manage', 'Review manager', 'Manage your cards', 'See every saved card by state, find weak spots, and mark, pause, reset, delete or practise many cards at once. Stays in your browser.'],
  ['numbers', 'Numbers and money', 'Numbers, money, time and dates', 'Listen and pick what you heard: numbers, prices, clock times and dates in your language. Works offline, no sign-up.'],
  ['tone', 'Tone variants', 'Formal and casual forms side by side', 'See how the same sentence changes with who you talk to, in 17 languages, with sound and romanization.'],
  ['songs', 'Songs and verses', 'Short verses for learners', 'Original short verses in 17 languages. Tap a word to hear it, play a line or the whole verse.'],
  ['journey', 'Journey and Bhasha Score', 'Your path through the phrasebook', 'A winding path through 560 phrases in 17 languages, a transparent Bhasha Score out of 1000, and a daily lamp. Everything stays on your device.'],
  ['audio', 'Audio lessons', 'Hands-free lessons you can do while walking', 'Hear a phrase, try to say it, hear it slowly, repeat it, then recall it. Hands-free audio lessons in 17 languages, built from the phrasebook. Works offline.'],
  ['roleplay', 'Role-play', 'Scenes where your reply changes the conversation', 'Branching role-plays: a cafe, a market, directions, a doctor, a hotel and dinner at a friend\'s home. Choose your reply, hear what comes next, earn stars.'],
  ['tales', 'Audio stories', 'Short stories at three levels', 'Short audio stories at three levels, from slow with full text to audio only, each with listening questions. 17 languages, free, offline.'],
  ['grammar', 'Grammar cards', '60-second grammar cards', 'Word order, postpositions and prepositions, and gender for each of 17 languages, with a word-by-word example and a build-the-sentence exercise.'],
  ['survival', 'Survival packs', 'Phrases for when you need them fast', 'Emergency, health, transport, stay, food, money, talk and time phrases in 17 languages, with audio, a big show-it screen and a printable list.'],
  ['bridge', 'Pan-Indic bridge', 'Same word, many languages', 'See how everyday words are related across Hindi, Marathi, Gujarati, Bengali, Assamese, Odia, Nepali, Telugu, Kannada, Tamil and Malayalam. Tap a word to hear it.'],
  ['camera', 'Camera lookup', 'Read signs and menus offline', 'Take a photo of a sign, menu or label and read the text on your device in 11 Indian languages. Nothing is uploaded.'],
  ['drive', 'Car mode', 'Hands-free audio practice', 'Big buttons and lock-screen controls for hands-free phrase practice while you travel. Works with Bluetooth and car controls.'],
  ['build', 'Build the sentence', 'Drag the words into order', 'Build sentences by dragging word tiles into order, in 17 languages, with audio. Tap or keyboard works too.'],
  ['privacy', 'Free and private', 'Free, private and offline', 'Bhasha is free, has no accounts, no ads and no tracking. See exactly what is saved in your browser, download it, restore it or delete it.'],
  ['phrases', 'Phrases', 'Everyday phrases', 'A phrasebook of 560 everyday phrases (greetings, conversation, travel, shopping, health, work and numbers) in seventeen languages with romanization and audio.']
];
fs.mkdirSync(OUT, { recursive: true });
for (const e of fs.readdirSync(OUT, { withFileTypes: true })) { const p = path.join(OUT, e.name); if (e.isDirectory() && ROUTES.some(r => r[0] && r[0] === e.name)) fs.rmSync(p, { recursive: true }); }
for (const f of ['index.html', '404.html', 'app.js', 'app.css', 'sw.js', 'sitemap.xml', 'robots.txt', 'site.webmanifest', 'favicon.svg', 'apple-touch-icon.png', 'icon-maskable-512.png']) fs.rmSync(path.join(OUT, f), { force: true });
const bundle = FILES.map(f => fs.readFileSync(path.join(SRC, f + '.js'), 'utf8')).join('\n;\n');
const css = fs.readFileSync(path.join(SRC, 'app.css'), 'utf8');
const ver = crypto.createHash('sha1').update(bundle + css).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(OUT, 'app.js'), bundle); fs.writeFileSync(path.join(OUT, 'app.css'), css);
if (!fs.existsSync(path.join(OUT, 'assets'))) throw new Error('assets/fonts missing');
const THEME = "(function(){try{var t=localStorage.getItem('el-theme');if(t!=='light'&&t!=='dark'&&t!=='new')t=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','light')}})()";
const THEME_HASH = crypto.createHash('sha256').update(THEME).digest('base64');
function page({ title, desc, url, body, ld, canon = true }) {
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'sha256-${THEME_HASH}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#1c1b4b">
${canon ? `<link rel="canonical" href="${url}">\n` : ''}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Bhasha"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:type" content="website"><meta property="og:site_name" content="Bhasha by EknathaLabs">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<script>${THEME}</script>
<link rel="preload" href="/assets/fonts/poppins-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/app.css?v=${ver}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="skip" href="#app">Skip to content</a>
<header class="top" id="hdr"><div class="wrap bar"><a class="brand" href="/"><b><svg viewBox="14 14 36 36" width="22" height="22" aria-hidden="true"><path d="${MARK}" fill="currentColor"/></svg></b><span>Bhasha<small>EknathaLabs</small></span></a></div></header>
<main class="wrap" id="app" tabindex="-1">
${body}
<noscript><p class="note">Bhasha needs JavaScript. It runs entirely in your browser and sends nothing anywhere.</p></noscript>
</main>
<footer class="foot" id="ftr"><div class="wrap"><span>Part of EknathaLabs · <a href="https://eknathalabs.com/">eknathalabs.com</a></span></div></footer>
<div class="toast" id="toast" role="status" hidden></div>
<script src="/app.js?v=${ver}" defer></script>
</body>
</html>
`;
}
const pub = { '@type': 'Organization', name: 'EknathaLabs', url: 'https://eknathalabs.com/' };
const nav = `<ul>${ROUTES.slice(1).map(r => `<li><a href="/${r[0]}/">${esc(r[1])}</a>: ${esc(r[2])}</li>`).join('')}</ul>`;
ROUTES.forEach(([id, name, h1, desc]) => {
  const url = BASE + '/' + (id ? id + '/' : '');
  const body = id ? `<h1>${esc(h1)}</h1><p class="lede">${esc(desc)}</p>${nav}` : `<section class="hero"><h1>${esc(h1)}</h1><p class="lede">${esc(desc)}</p></section>${nav}`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: id ? `Bhasha ${name}` : 'Bhasha', url, description: desc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, isPartOf: { '@type': 'WebSite', name: 'Bhasha', url: BASE + '/' }, publisher: pub }];
  if (id) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Bhasha', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: name, item: url }] });
  const title = id ? `${name}: ${h1} | Bhasha by EknathaLabs` : 'Bhasha: learn spoken languages from what you watch and read | EknathaLabs';
  const html = page({ title, desc, url, body, ld });
  if (id) { fs.mkdirSync(path.join(OUT, id), { recursive: true }); fs.writeFileSync(path.join(OUT, id, 'index.html'), html); } else { fs.writeFileSync(path.join(OUT, 'index.html'), html); fs.writeFileSync(path.join(OUT, '404.html'), html.replace(/<link rel="canonical"[^>]*>\n/, '')); }
});
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROUTES.map(r => `<url><loc>${BASE}/${r[0] ? r[0] + '/' : ''}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
const sc = (n, name, d, ic) => ({ name, short_name: name, description: d, url: '/' + n + '/?utm=pwa', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }] });
fs.writeFileSync(path.join(OUT, 'site.webmanifest'), JSON.stringify({ id: '/', name: 'Bhasha: learn spoken languages', short_name: 'Bhasha', description: 'Free, offline, private language learning: phrases, audio lessons, role-play and stories in 17 languages.', lang: 'en', dir: 'ltr', start_url: '/?utm=pwa', scope: '/', display: 'standalone', display_override: ['standalone', 'minimal-ui'], orientation: 'any', background_color: '#fff9ee', theme_color: '#1c1b4b', categories: ['education', 'books', 'lifestyle'], icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }], shortcuts: [sc('journey', 'Journey', 'Your path and score'), sc('audio', 'Audio lesson', 'Hands-free lesson'), sc('review', 'Review', 'Words due today'), sc('roleplay', 'Role-play', 'Practise a conversation')] }));
fs.copyFileSync(path.join(__dirname, 'icons', 'icon.svg'), path.join(OUT, 'favicon.svg'));
for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) { const p = path.join(__dirname, 'icons', f); if (fs.existsSync(p)) fs.copyFileSync(p, path.join(OUT, f)); }
const pre = ['/', ...ROUTES.filter(r => r[0]).map(r => '/' + r[0] + '/'), '/app.js?v=' + ver, '/app.css?v=' + ver, '/favicon.svg', '/site.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png', ...['poppins-latin-400-normal', 'poppins-latin-600-normal', 'poppins-latin-700-normal', 'poppins-latin-800-normal', 'jetbrains-mono-latin-400-normal', 'noto-sans-bengali-bengali-400-normal', 'noto-sans-gujarati-gujarati-400-normal'].map(f => `/assets/fonts/${f}.woff2`)];
fs.writeFileSync(path.join(OUT, 'sw.js'), `const V='bhasha-${ver}',PRE=${JSON.stringify(pre)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bhasha-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;}).catch(()=>r.mode==='navigate'?(caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('/'))):Response.error())));});
`);
console.log('built Bhasha, version', ver, '->', OUT);
