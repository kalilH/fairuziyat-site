// Static site generator for Roseyal Home. No dependencies.
// Run: node build.js   → refreshes videos.json from the channel RSS, writes ./site
const fs = require('fs');
const path = require('path');

// ---- edit these ----
const SITE = (process.env.SITE_URL || 'https://YOUR-DOMAIN.com').replace(/\/$/, '');
const CHANNEL_ID = 'UCZ8pmJmYKJ5QiggYTnqDP0g';
const CHANNEL = 'https://www.youtube.com/@Roseyal_Home';
const SUBSCRIBE = CHANNEL + '?sub_confirmation=1';
const NAME = 'Roseyal Home';
const FILTER = /فيروز/; // only videos whose title matches go on the site
// Impressum (required in Germany). The build refuses to publish to a real domain while these are empty.
const OWNER = { name: '', street: '', city: '', email: 'kontakt@fairuziyat.com' };

const TOPICS = [
  { slug: 'winter', name: 'فيروزيات الشتاء', title: 'فيروزيات الصباح في الشتاء | أغاني فيروز مع أجواء شتوية دافئة',
    test: v => /شتا|شتوي/.test(v.title + v.desc),
    intro: [
      'حين يبرد الصباح وتطول ساعات الليل، يصبح فنجان القهوة الساخن وصوت فيروز أدفأ رفيقين لبداية اليوم. جمعنا هنا فيديوهات فيروزيات الصباح التي صوّرناها في أجواء الشتاء: شمس خجولة تشرق فوق البحيرة، نسمات باردة بين الأشجار العارية، ودفء البيت الريفي.',
      'كل فيديو جلسة طويلة تقارب الساعة من أجمل أغاني فيروز الصباحية، مناسبة للقراءة أو العمل أو الدراسة أو مجرد الجلوس بهدوء قرب النافذة. اختر الفيديو الذي يناسب مزاجك اليوم، واترك فيروز ترافق صباحك الشتوي.'
    ] },
  { slug: 'autumn', name: 'فيروزيات الخريف', title: 'فيروزيات الصباح في الخريف | أجمل أغاني فيروز مع أوراق الخريف',
    test: v => /خريف/.test(v.title + v.desc),
    intro: [
      'للخريف مع فيروز حكاية خاصة: أوراق ذهبية تتساقط على الطريق، ضوء صباحي دافئ، ونسمة باردة تذكّر بالحنين. في هذه الصفحة تجدون كل جولاتنا الصباحية في الخريف، مصوّرة بين الغابات والقرى وضفاف الأنهار، على أنغام أجمل أغاني فيروز.',
      'هذه الفيديوهات هي الأكثر مشاهدة على قناتنا، لأن الخريف وفيروز يجتمعان في مزاج واحد: هدوء، ذكريات، وفنجان قهوة سادة. ابدأوا بأي فيديو، فكل واحد منها جلسة كاملة من فيروزيات الصباح.'
    ] },
  { slug: 'nature', name: 'فيروز والطبيعة', title: 'فيروز والطبيعة | أغاني فيروز مع مناظر طبيعية هادئة وخرير النهر',
    test: v => /طبيع|نهر|جبال|بحيرة|ريف|قرى/.test(v.title),
    intro: [
      'نحب أن نصوّر الطبيعة كما هي: طريق ترابي بين الحقول، نهر يجري بهدوء، جبال خضراء، وبيوت ريفية في الصباح الباكر. ثم نضع فوقها صوت فيروز، فيصبح المشهد رحلة هادئة تبعد عنكم ضجيج اليوم.',
      'هذه المجموعة لمن يبحث عن أغاني فيروز مع أصوات ومناظر الطبيعة، للاسترخاء أو التأمل أو لبداية يوم رايق. كل الفيديوهات مصوّرة من قبلنا خلال جولاتنا الصباحية.'
    ] },
  { slug: 'germany', name: 'فيروز في ألمانيا', title: 'فيروز الصباح من ألمانيا | رحلات بالقطار وطبيعة الريف الألماني',
    test: v => /ألمانيا|القطار/.test(v.title + v.desc),
    intro: [
      'نعيش في ألمانيا، ونحمل معنا صباحات فيروز أينما ذهبنا. في هذه الفيديوهات نأخذكم في رحلة بالقطار بين أرياف ألمانيا، وجولات بين حقولها الخضراء وقراها الهادئة، مع فنجان قهوة وأجمل أغاني فيروز.',
      'إن كنتم من محبي فيروز في الغربة، أو تحبون اكتشاف الطبيعة الأوروبية بروح عربية، فهذه الصفحة لكم.'
    ] },
];

const GUIDE = {
  slug: 'fairuz-morning-songs',
  name: 'أجمل أغاني فيروز الصباحية',
  title: 'أجمل أغاني فيروز الصباحية | لماذا نسمع فيروز في الصباح؟',
  desc: 'دليل فيروزيات الصباح: لماذا ارتبط صوت فيروز بالصباح والقهوة، وكيف تستمع إلى أجمل أغاني فيروز الصباحية في جلسة هادئة مع الطبيعة.',
  html: `
<p>في كثير من البيوت العربية يبدأ الصباح بطقس واحد لا يتغيّر: فنجان قهوة، نافذة مفتوحة، وصوت فيروز. هذه العادة التي توارثتها أجيال، جعلت من عبارة <strong>«فيروزيات الصباح»</strong> واحدة من أكثر العبارات التي يبحث عنها محبو الطرب كل يوم.</p>
<h2>من هي فيروز؟</h2>
<p>فيروز، واسمها الحقيقي نهاد حداد، مطربة لبنانية تُعدّ من أعظم الأصوات في تاريخ الموسيقى العربية. ارتبط اسمها بالأخوين رحباني، عاصي ومنصور، اللذين صنعا معها مدرسة غنائية كاملة تجمع الشعر البسيط والألحان الرقيقة وصور القرية والطبيعة. وفيما بعد أضاف ابنها زياد الرحباني لونًا جديدًا إلى مسيرتها.</p>
<h2>لماذا فيروز في الصباح؟</h2>
<p>أغاني فيروز هادئة من غير أن تكون حزينة، ودافئة من غير أن تكون صاخبة. صوتها يشبه بداية اليوم: صافٍ وخفيف ومليء بالأمل. ولهذا اعتادت الإذاعات العربية لعقود أن تفتتح بثها الصباحي بأغانيها، حتى صار صوت فيروز عند الملايين إشارةً إلى أن اليوم قد بدأ.</p>
<p>كما أن كثيرًا من أغانيها يدور حول الطبيعة: القمر، والشتاء، والطرقات، والأشجار، والضيعة. لذلك تبدو طبيعيةً تمامًا حين تُسمع مع مشاهد الطبيعة والقهوة الصباحية.</p>
<h2>كيف تستمتع بفيروزيات الصباح؟</h2>
<ul>
<li><strong>مع القهوة:</strong> اختر جلسة طويلة (حوالي ساعة) واتركها تعمل في الخلفية وأنت تحضّر قهوتك.</li>
<li><strong>للعمل والدراسة:</strong> الإيقاع الهادئ يساعد على التركيز دون أن يشتّت الانتباه.</li>
<li><strong>حسب الفصل:</strong> في <a href="/autumn/">الخريف</a> أوراق ذهبية وحنين، وفي <a href="/winter/">الشتاء</a> دفء وقهوة ساخنة، ومع <a href="/nature/">الطبيعة</a> خرير النهر والجبال.</li>
</ul>
<h2>جلساتنا الصباحية مع فيروز</h2>
<p>في قناة ${NAME} نصوّر بأنفسنا جولات صباحية في الطبيعة والقرى ونضع عليها أجمل أغاني فيروز، لتكون رفيقة صباحكم. هذه أكثر الجلسات مشاهدةً:</p>`,
};

// ---- helpers ----
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const unxml = s => String(s || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const noEmoji = s => s.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, ' ').replace(/\s+/g, ' ').replace(/^[\s|]+|[\s|+]+$/g, '').trim();
const isoDur = s => `PT${Math.floor(s / 3600)}H${Math.floor(s % 3600 / 60)}M${s % 60}S`;
const hms = s => s ? (s >= 3600 ? `${Math.floor(s / 3600)}:` : '') + `${Math.floor(s % 3600 / 60)}`.padStart(s >= 3600 ? 2 : 1, '0') + ':' + `${s % 60}`.padStart(2, '0') : '';
const arDate = d => new Date(d.slice(0, 10)).toLocaleDateString('ar', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const CTA_LINE = /اشترا?ك|اشتركوا|جرس|لايك|الإعجاب|Roseyal_Home#/;
const paras = d => d.split('\n').map(l => l.trim()).filter(l => l.length > 2 && !l.startsWith('#') && !CTA_LINE.test(l));
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
// Thumbnails are copied to /img at build time: no Google request until a visitor presses play (GDPR), and images index under our domain.
const img = (id, q = 'hqdefault') => `/img/${id}-${q}.jpg`;
const thumb = (id, q) => SITE + img(id, q);
async function saveThumbs(videos, out) {
  fs.mkdirSync(path.join(out, 'img'), { recursive: true });
  await Promise.all(videos.flatMap(v => ['mqdefault', 'hqdefault'].map(async q => {
    const r = await fetch(`https://i.ytimg.com/vi/${v.id}/${q}.jpg`).catch(() => null);
    if (r && r.ok) fs.writeFileSync(path.join(out, img(v.id, q)), Buffer.from(await r.arrayBuffer()));
    else console.warn('thumbnail missing:', v.id, q);
  })));
}

// ---- data: merge newest uploads from the channel RSS (15 latest) ----
async function loadVideos() {
  const file = path.join(__dirname, 'videos.json');
  const videos = JSON.parse(fs.readFileSync(file, 'utf8'));
  try {
    const xml = await (await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`)).text();
    let added = 0;
    for (const e of xml.split('<entry>').slice(1)) {
      const g = re => (e.match(re) || [])[1];
      const id = g(/<yt:videoId>(.*?)<\/yt:videoId>/);
      const title = unxml(g(/<title>([\s\S]*?)<\/title>/));
      const views = +(g(/views="(\d+)"/) || 0);
      const old = videos.find(v => v.id === id);
      if (old) { if (views) old.views = views; continue; }
      if (!FILTER.test(title)) continue;
      videos.push({ id, title, seconds: 0, views, date: g(/<published>(.*?)<\/published>/), desc: unxml(g(/<media:description>([\s\S]*?)<\/media:description>/)) });
      added++;
    }
    // ponytail: only save when videos were added, so the scheduled job commits only real changes
    if (added) fs.writeFileSync(file, JSON.stringify(videos, null, 1));
    console.log(`RSS: ${added} new video(s), view counts refreshed`);
  } catch (err) {
    console.warn('RSS skipped (offline?):', err.message);
  }
  return videos
    .map(v => ({ ...v, t: noEmoji(v.title), p: paras(v.desc) }))
    .map(v => ({ ...v, topics: TOPICS.filter(t => t.test(v)) }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

// ---- templates ----
const CSS = `*{box-sizing:border-box}body{margin:0;font:17px/1.8 system-ui,"Segoe UI","Noto Sans Arabic",Tahoma,sans-serif;background:#faf6f0;color:#3b2a20}
a{color:#9a4f2a}img{max-width:100%;display:block}
.wrap{max-width:1100px;margin:auto;padding:0 16px}
header{background:#3b2a20;color:#f3e6d6}header .wrap{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;padding:10px 16px}
header a{color:#f3e6d6;text-decoration:none}.logo{font-weight:700;font-size:20px;margin-inline-end:auto}
nav{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px}
.btn{display:inline-block;background:#c4302b;color:#fff!important;text-decoration:none;padding:8px 16px;border-radius:999px;font-weight:700;font-size:15px}
.btn.alt{background:#3b2a20}
h1{font-size:clamp(24px,4vw,34px);line-height:1.4;margin:28px 0 10px}h2{font-size:22px;margin:32px 0 12px}
.lead{font-size:18px;max-width:780px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px;margin:16px 0 8px}
.card{text-decoration:none;color:inherit;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 4px #0001;position:relative}
.card img{aspect-ratio:16/9;width:100%;object-fit:cover;background:#ddd}
.card h3{font-size:15px;line-height:1.6;margin:0;padding:10px 12px 12px}
.dur{position:absolute;top:8px;left:8px;background:#000c;color:#fff;font-size:12px;padding:1px 6px;border-radius:4px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.chips a{background:#efe2d2;padding:4px 12px;border-radius:999px;text-decoration:none;color:#3b2a20;font-size:15px}
.player{position:relative;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden;max-width:900px}
.player button{all:unset;cursor:pointer;display:block;width:100%;height:100%}
.player img,.player iframe{width:100%;height:100%;object-fit:cover;border:0}
.play{position:absolute;inset:50% auto auto 50%;translate:-50% -50%;width:76px;height:54px;background:#c4302b;border-radius:14px}
.play::after{content:"";position:absolute;inset:50% auto auto 54%;translate:-50% -50%;border-style:solid;border-width:13px 0 13px 22px;border-color:transparent transparent transparent #fff}
.player button:focus-visible{outline:4px solid #f5b041;outline-offset:-4px}
.meta{color:#7a6152;font-size:15px;margin:10px 0}.actions{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}
.crumbs{font-size:14px;margin-top:18px;color:#7a6152}
.cta{background:#3b2a20;color:#f3e6d6;border-radius:14px;padding:22px;margin:36px 0;text-align:center}.cta p{margin:0 0 12px}
footer{margin-top:40px;padding:22px 0;background:#efe2d2;font-size:14px}footer .wrap{display:flex;flex-wrap:wrap;gap:8px 18px}`;

const PLAYER_JS = `<script>document.querySelectorAll('.player button').forEach(b=>b.onclick=()=>{const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.id+'?autoplay=1&rel=0';f.title=b.getAttribute('aria-label');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;b.replaceWith(f)})</script>`;

function page({ title, desc, url, img, body, schema, player }) {
  return `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:locale" content="ar_AR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#3b2a20">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>☕</text></svg>">
<style>${CSS}</style>
${schema ? ld(schema) : ''}
</head><body>
<header><div class="wrap"><a class="logo" href="/">☕ ${NAME}</a>
<nav><a href="/${GUIDE.slug}/">${GUIDE.name}</a>${TOPICS.map(t => `<a href="/${t.slug}/">${t.name}</a>`).join('')}</nav>
<a class="btn" href="${SUBSCRIBE}" rel="noopener">اشترك في القناة</a></div></header>
<main class="wrap">${body}</main>
<footer><div class="wrap"><span>© ${new Date().getFullYear()} ${NAME}</span><a href="${CHANNEL}">قناتنا على يوتيوب</a><a href="/impressum/">Impressum</a><a href="/datenschutz/">Datenschutz</a><span>موقع معجبين غير رسمي، غير تابع للسيدة فيروز أو لأصحاب حقوق أغانيها.</span></div></footer>
${player ? PLAYER_JS : ''}
</body></html>`;
}

const card = v => `<a class="card" href="/v/${v.id}/"><img src="${img(v.id, 'mqdefault')}" width="320" height="180" loading="lazy" decoding="async" alt="${esc(v.t)}">${v.seconds ? `<span class="dur">${hms(v.seconds)}</span>` : ''}<h3>${esc(v.t)}</h3></a>`;
const grid = vs => `<div class="grid">${vs.map(card).join('')}</div>`;
const cta = `<div class="cta"><p>فيديو جديد من فيروزيات الصباح كل يومين أو ثلاثة. اشتركوا ليصلكم كل جديد ☕</p><a class="btn" href="${SUBSCRIBE}" rel="noopener">اشترك في ${NAME} على يوتيوب</a></div>`;
const chips = ts => `<div class="chips">${ts.map(t => `<a href="/${t.slug}/">${t.name}</a>`).join('')}</div>`;
const videoUrl = v => `${SITE}/v/${v.id}/`;
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });
const videoSchema = v => ({
  '@type': 'VideoObject', name: v.t, description: noEmoji(v.p.join(' ') || v.t).slice(0, 2000),
  thumbnailUrl: thumb(v.id), uploadDate: v.date,
  ...(v.seconds && { duration: isoDur(v.seconds) }),
  embedUrl: `https://www.youtube.com/embed/${v.id}`, url: videoUrl(v),
  ...(v.views && { interactionStatistic: { '@type': 'InteractionCounter', interactionType: { '@type': 'WatchAction' }, userInteractionCount: v.views } }),
  publisher: { '@type': 'Organization', name: NAME, url: CHANNEL },
});

// ---- build ----
(async () => {
  if (!SITE.includes('YOUR-DOMAIN') && Object.values(OWNER).some(v => !v)) {
    console.error('✖ Fill in OWNER (name, street, city, email) in build.js before publishing: the Impressum is required by law.');
    process.exit(1);
  }
  const videos = await loadVideos();
  const top = [...videos].sort((a, b) => b.views - a.views);
  const out = path.join(__dirname, 'site');
  fs.rmSync(out, { recursive: true, force: true });
  await saveThumbs(videos, out);
  const write = (url, html) => { const f = path.join(out, url, url.endsWith('.xml') || url.endsWith('.txt') || url.endsWith('.html') ? '' : 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
  const urls = [];
  const emit = (url, opts) => { write(url, page({ url, ...opts })); urls.push(url); };

  // home
  emit('/', {
    title: `فيروزيات الصباح | أجمل أغاني فيروز مع قهوة الصباح والطبيعة – ${NAME}`,
    desc: 'فيروزيات الصباح: جلسات طويلة من أجمل أغاني فيروز مع قهوة الصباح وأجواء الخريف والشتاء ومناظر الطبيعة الهادئة. شاهدوا واشتركوا في قناة Roseyal Home.',
    img: thumb(top[0].id), player: false,
    schema: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebSite', name: NAME, url: SITE + '/', inLanguage: 'ar' },
      { '@type': 'Organization', name: NAME, url: SITE + '/', sameAs: [CHANNEL] },
    ] },
    body: `<h1>فيروزيات الصباح مع ${NAME} ☕</h1>
<p class="lead">صباحكم فيروز وقهوة. هنا تجدون كل جلساتنا الصباحية: ساعة كاملة من أجمل أغاني فيروز على مشاهد طبيعية صوّرناها بأنفسنا، في الخريف والشتاء وبين الأنهار والجبال والقرى الهادئة.</p>
<div class="actions"><a class="btn" href="${SUBSCRIBE}" rel="noopener">اشترك في القناة</a><a class="btn alt" href="/${GUIDE.slug}/">لماذا فيروز في الصباح؟</a></div>
<h2>الأكثر مشاهدة</h2>${grid(top.slice(0, 6))}
<h2>تصفّح حسب الأجواء</h2>${chips(TOPICS)}
<h2>أحدث فيروزيات الصباح</h2>${grid(videos)}${cta}`,
  });

  // guide (targets the biggest query)
  emit(`/${GUIDE.slug}/`, {
    title: GUIDE.title, desc: GUIDE.desc, img: thumb(top[0].id), player: false,
    schema: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', headline: GUIDE.title, description: GUIDE.desc, inLanguage: 'ar', image: thumb(top[0].id),
        datePublished: '2026-12-09', dateModified: new Date().toISOString().slice(0, 10), author: { '@type': 'Organization', name: NAME, url: CHANNEL }, mainEntityOfPage: `${SITE}/${GUIDE.slug}/` },
      crumbs([['الرئيسية', '/'], [GUIDE.name, `/${GUIDE.slug}/`]]),
    ] },
    body: `<div class="crumbs"><a href="/">الرئيسية</a> › ${GUIDE.name}</div><h1>${GUIDE.name}: لماذا نسمع فيروز في الصباح؟</h1>${GUIDE.html}${grid(top.slice(0, 9))}${cta}`,
  });

  // topic pages
  for (const t of TOPICS) {
    const vs = videos.filter(v => v.topics.includes(t));
    const desc = noEmoji(t.intro[0]).slice(0, 155);
    emit(`/${t.slug}/`, {
      title: t.title, desc, img: thumb((vs[0] || top[0]).id), player: false,
      schema: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'CollectionPage', name: t.title, description: desc, inLanguage: 'ar',
          mainEntity: { '@type': 'ItemList', itemListElement: vs.map((v, i) => ({ '@type': 'ListItem', position: i + 1, url: videoUrl(v) })) } },
        crumbs([['الرئيسية', '/'], [t.name, `/${t.slug}/`]]),
      ] },
      body: `<div class="crumbs"><a href="/">الرئيسية</a> › ${t.name}</div><h1>${esc(t.title.split('|')[0].trim())}</h1>${t.intro.map(p => `<p class="lead">${p}</p>`).join('')}
<h2>${t.name} (${vs.length} فيديو)</h2>${grid(vs)}<h2>أجواء أخرى</h2>${chips(TOPICS.filter(x => x !== t))}${cta}`,
    });
  }

  // video pages
  for (const v of videos) {
    const related = top.filter(r => r !== v && r.topics.some(t => v.topics.includes(t))).concat(top.filter(r => r !== v)).filter((r, i, a) => a.indexOf(r) === i).slice(0, 6);
    const desc = (v.p.join(' ') || v.t).replace(/\s+/g, ' ');
    const watch = `https://www.youtube.com/watch?v=${v.id}`;
    emit(`/v/${v.id}/`, {
      title: v.t.length > 70 ? v.t.slice(0, 68) + '…' : `${v.t} | ${NAME}`,
      desc: noEmoji(desc).slice(0, 155), img: thumb(v.id), player: true,
      schema: { '@context': 'https://schema.org', '@graph': [videoSchema(v),
        crumbs([['الرئيسية', '/'], ...(v.topics[0] ? [[v.topics[0].name, `/${v.topics[0].slug}/`]] : []), [v.t, `/v/${v.id}/`]])] },
      body: `<div class="crumbs"><a href="/">الرئيسية</a>${v.topics[0] ? ` › <a href="/${v.topics[0].slug}/">${v.topics[0].name}</a>` : ''}</div>
<h1>${esc(v.t)}</h1>
<div class="player"><button type="button" data-id="${v.id}" aria-label="تشغيل: ${esc(v.t)}"><img src="${img(v.id)}" width="480" height="360" fetchpriority="high" alt="${esc(v.t)}"><span class="play"></span></button></div>
<p class="meta">${v.seconds ? `المدة: ${hms(v.seconds)} · ` : ''}نُشر في ${arDate(v.date)} · عند التشغيل يتم الاتصال بيوتيوب (<a href="/datenschutz/">Datenschutz</a>)</p>
<div class="actions"><a class="btn" href="${watch}" rel="noopener">شاهد على يوتيوب</a><a class="btn alt" href="${SUBSCRIBE}" rel="noopener">اشترك في القناة</a></div>
<h2>عن هذا الفيديو</h2>${(v.p.length ? v.p : [v.t]).map(p => `<p>${esc(noEmoji(p))}</p>`).join('')}
${v.topics.length ? `<h2>الأجواء</h2>${chips(v.topics)}` : ''}
<h2>فيديوهات مشابهة</h2>${grid(related)}${cta}`,
    });
  }

  // legal pages (Germany: required). Fill in before going live.
  const o = Object.fromEntries(Object.entries(OWNER).map(([k, v]) => [k, esc(v || `[${k}]`)]));
  const addr = `${o.name}<br>${o.street}<br>${o.city}<br>Deutschland`;
  const legal = (url, h, html) => write(url, page({ url, title: `${h} – ${NAME}`, desc: h, img: thumb(top[0].id),
    body: `<div lang="de" dir="ltr"><h1>${h}</h1>${html}</div>` }).replace('<head>', '<head><meta name="robots" content="noindex">'));
  legal('/impressum/', 'Impressum', `<p>Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG)</p><p>${addr}</p>
<h2>Kontakt</h2><p>E-Mail: <a href="mailto:${o.email}">${o.email}</a></p>
<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2><p>${o.name}, Anschrift wie oben</p>
<h2>Haftung für Links</h2><p>Diese Website enthält Links zu externen Websites Dritter, insbesondere zu YouTube, auf deren Inhalte wir keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entfernen wir derartige Links umgehend.</p>
<p>Dies ist eine inoffizielle Fan-Website. Sie steht in keiner Verbindung zu Fairuz oder den Inhabern der Rechte an ihren Liedern.</p>`);
  legal('/datenschutz/', 'Datenschutzerklärung', `<h2>1. Verantwortlicher</h2><p>${addr}<br>E-Mail: <a href="mailto:${o.email}">${o.email}</a></p>
<h2>2. Hosting</h2><p>Diese Website wird bei GitHub Pages gehostet (GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA). Beim Aufruf verarbeitet GitHub technisch notwendige Daten wie IP-Adresse, Datum und Uhrzeit, aufgerufene Seite und Browsertyp in Server-Logfiles, um die Website auszuliefern und ihre Sicherheit zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Dabei können Daten in die USA übermittelt werden. Weitere Informationen: <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>.</p>
<p>Die Namensauflösung (DNS) der Domain erfolgt über Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, USA). Cloudflare verarbeitet dabei nur DNS-Anfragen, nicht den Abruf der Seiten selbst.</p>
<h2>3. Keine Cookies, kein Tracking</h2><p>Diese Website setzt keine Cookies und verwendet keine Analyse- oder Tracking-Werkzeuge. Alle Bilder werden von unserem eigenen Server geladen.</p>
<h2>4. YouTube-Videos</h2><p>Die Videos sind im erweiterten Datenschutzmodus (youtube-nocookie.com) eingebunden und werden erst geladen, wenn Sie auf ein Vorschaubild klicken. Erst dann wird eine Verbindung zu YouTube (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland) hergestellt. Dabei werden unter anderem Ihre IP-Adresse und die aufgerufene Seite an YouTube übermittelt, und YouTube kann Cookies setzen sowie Daten in die USA übertragen. Rechtsgrundlage ist Ihre Einwilligung durch den Klick (Art. 6 Abs. 1 lit. a DSGVO). Weitere Informationen: <a href="https://policies.google.com/privacy">Datenschutzerklärung von Google</a>.</p>
<p>Links zu unserem YouTube-Kanal sind einfache Verlinkungen. Daten werden erst übertragen, wenn Sie den Link anklicken.</p>
<h2>5. Ihre Rechte</h2><p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Einschränkung der Verarbeitung, auf Datenübertragbarkeit sowie auf Widerspruch (Art. 15–21 DSGVO). Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen. Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO). Wenden Sie sich dazu an die oben genannte E-Mail-Adresse.</p>
<p>Stand: Dezember 2026</p>`);

  write('/404.html', page({ url: '/404.html', title: `الصفحة غير موجودة – ${NAME}`, desc: '', img: thumb(top[0].id),
    body: `<h1>الصفحة غير موجودة</h1><p>جرّبوا <a href="/">الصفحة الرئيسية</a> أو أشهر فيديوهاتنا:</p>${grid(top.slice(0, 3))}` }).replace('<head>', '<head><meta name="robots" content="noindex">'));

  // sitemap with video extension + robots
  const xe = s => esc(s);
  const byUrl = Object.fromEntries(videos.map(v => [`/v/${v.id}/`, v]));
  write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urls.map(u => { const v = byUrl[u]; return `<url><loc>${SITE}${u}</loc>${v ? `<lastmod>${v.date.slice(0, 10)}</lastmod><video:video><video:thumbnail_loc>${thumb(v.id)}</video:thumbnail_loc><video:title>${xe(v.t)}</video:title><video:description>${xe(noEmoji(v.p.join(' ') || v.t).slice(0, 2000))}</video:description><video:player_loc>https://www.youtube.com/embed/${v.id}</video:player_loc>${v.seconds ? `<video:duration>${v.seconds}</video:duration>` : ''}<video:publication_date>${v.date}</video:publication_date></video:video>` : ''}</url>`; }).join('\n')}
</urlset>`);
  write('/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

  console.log(`Built ${urls.length} pages (${videos.length} videos) → site/`);
  if (SITE.includes('YOUR-DOMAIN')) console.warn('⚠ Set SITE_URL to your real domain before deploying, e.g.  $env:SITE_URL="https://example.com"; node build.js');
  console.warn('⚠ Fill in site/impressum and site/datenschutz text in build.js before going live.');
})();
