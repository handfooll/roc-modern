const escRaw = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// keep short Russian words on the same line as the next word (from the client draft)
const glue = s => String(s).replace(/(?<=^|[\s(«])(в|во|и|с|со|к|ко|у|о|об|а|но|до|от|на|по|из|за|без|для|не|при|под|над|через|про|г\.)\s/gi, '$1 ');
let esc = escRaw;

// the client's Kremlin + pagoda skyline (kept as the signature), drawn on load
const skyline = `<svg class="skyline" viewBox="0 -14 420 116" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
<path pathLength="1" class="draw" stroke="currentColor" stroke-width="1.6" d="M2 90H34V64C20 64 10 58 5 46C26 58 50 56 70 46C90 56 114 58 134 46C129 58 118 64 106 64V90H196V66H206V58H214V66H222V58H230V66H238V90H196M204 58V38H232V58M208 38V30H228V38M212 30L218 8L224 30M240 90H418"/>
<path pathLength="1" class="draw accent" stroke-width="1.6" d="M2 96C80 100 150 96 218 96S350 100 418 94"/>
<path class="star" d="M218 -8l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>
</svg>`;

const icons = {
  higher: '<path d="M3 9l9-5 9 5-9 5-9-5z"/><path d="M7 11.5V16c0 1.4 2.2 3 5 3s5-1.6 5-3v-4.5"/><path d="M21 9v6"/>',
  rki: '<path d="M4 5h11a3 3 0 013 3v11H7a3 3 0 01-3-3V5z"/><path d="M8 9h6M8 13h4"/><path d="M18 8h2v11"/>',
  start: '<path d="M12 3l2.2 4.8L19 9l-3.6 3.4.9 5L12 15l-4.3 2.4.9-5L5 9l4.8-1.2L12 3z"/>',
};
const icon = id => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[id] || icons.start}</svg>`;
const check = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10.5l3.2 3L15 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const arrow = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h11m-4-4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// BlurText port: one span per word, index drives the stagger
const words = s => esc(s).split(/ (?![^<]*>)/).map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');

export function page(t, unis, { partners = [], base = '', alt = null, site = '' } = {}) {
  const zh = t.lang !== 'ru', b = base;
  const langLink = alt ? `<a class="lang" href="${escRaw(alt.href)}" hreflang="${escRaw(alt.lang)}" lang="${escRaw(alt.lang)}" aria-label="${escRaw(alt.title)}">${escRaw(alt.label)}</a>` : '';
  esc = t.lang === 'ru' ? s => escRaw(glue(s)) : escRaw;
  const ui = t.lang === 'ru'
    ? { skip: 'К содержанию', nav: 'Разделы', menu: 'Меню', unis: 'вуз|вуза|вузов', shown: 'Показано', strip: 'Вузы-партнёры', step: 'Шаг', top: 'Флагман' }
    : { skip: '跳到内容', nav: '导航', menu: '菜单', unis: '所', shown: '显示', strip: '合作院校', step: '步骤', top: '重点' };
  const cityName = Object.fromEntries(t.cities);
  const profName = Object.fromEntries(t.profiles);
  const count = k => k === 'all' ? unis.length : unis.filter(u => u.city.includes(k)).length;
  const pcount = k => k === 'all' ? unis.length : unis.filter(u => u.profile === k).length;
  const chip = (group, [k, label], n) =>
    `<button type="button" class="chip" data-${group}="${escRaw(k)}" aria-pressed="${k === 'all'}">${esc(label)}<span class="n">${n}</span></button>`;
  const uniCard = u => {
    const place = u.place || u.city.map(c => cityName[c]).join(', ');
    const dir = t.uni_dir_prefix + (zh && u.zh ? u.zh : u.short ? `${u.short} (${u.ru})` : u.ru);
    return `<li class="uni" data-city="${escRaw(u.city.join(' '))}" data-profile="${escRaw(u.profile || '')}"${u.top ? ' data-top' : ''}>
<div class="uni-head"><div class="ulogo"><img src="${b}img/${escRaw(u.logo)}.webp" width="${+u.lw / 2}" height="${+u.lh / 2}" loading="lazy" decoding="async" alt=""></div>${u.top ? `<span class="badge">${ui.top}</span>` : ''}</div>
${zh && u.zh ? `<h3 lang="zh-CN">${escRaw(u.zh)}</h3>\n<p class="en" lang="en">${escRaw(u.en)}</p>` : `<h3>${esc(u.ru)}</h3>`}
<p class="meta">${esc(place)}${u.profile ? ' · ' + esc(profName[u.profile]) : ''}</p>${(zh ? u.note_zh : u.note) ? `\n<p class="meta">${esc(zh ? u.note_zh : u.note)}</p>` : ''}
<button type="button" class="link" data-open="${escRaw(dir)}">${esc(t.uni_cta)}${arrow}</button>
</li>`;
  };
  const partnerBtn = cls => `<button type="button" class="${cls}" data-open="${escRaw(t.partner_dir)}" data-label="${escRaw(t.partner_contact)}">${esc(t.partner_dir)}</button>`;
  const dirOptions = t.programs.map(p => `<option>${escRaw(p.dir)}</option>`).join('');
  const logoRow = unis.map(u => `<li><img src="${b}img/${escRaw(u.logo)}.webp" width="${+u.lw / 2}" height="${+u.lh / 2}" loading="lazy" decoding="async" alt=""></li>`).join('');
  const isNum = s => /^\d+$/.test(s);

  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escRaw(t.title)}</title>
<meta name="description" content="${escRaw(t.description)}">
<meta name="theme-color" content="#0b2a5b">
<meta name="robots" content="noindex">
<link rel="icon" href="${b}favicon.png" type="image/png">
<link rel="apple-touch-icon" href="${b}apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${escRaw(t.title)}">
<meta property="og:description" content="${escRaw(t.description)}">
<meta property="og:image" content="${site ? escRaw(site) : b}og.png">${alt ? `\n<link rel="alternate" hreflang="${escRaw(alt.lang)}" href="${escRaw(alt.href)}">` : ''}
<link rel="stylesheet" href="${b}tokens.css">
<link rel="stylesheet" href="${b}style.css">
<script src="${b}app.js" defer></script>
</head>
<body>
<div class="scroller" id="scroller">
<a class="skip" href="#main">${ui.skip}</a>
<header class="bar" id="bar">
<div class="wrap bar-in">
<a class="logo" href="#about" aria-label="俄罗斯教育中心 ${escRaw(t.brand_en)}"><img class="mark" src="${b}img/r.webp" width="65" height="74" alt=""><span class="words"><b>俄罗斯教育中心</b><span>${escRaw(t.brand_en)}</span></span></a>
<nav class="nav" aria-label="${ui.nav}">${t.nav.map(([h, l]) => h === 'partner' ? partnerBtn('navlink') : `<a class="navlink" href="${escRaw(h)}">${esc(l)}</a>`).join('')}</nav>
${langLink}<button type="button" class="btn sm" data-open="">${esc(t.cta_header)}</button>
</div>
</header>

<main id="main">
<section class="hero" id="about">
<div class="dots" aria-hidden="true"></div>
<div class="wrap hero-in">
<div class="hero-copy">
<p class="eyebrow"><span class="pulse" aria-hidden="true"></span><span>${zh ? `俄罗斯教育中心 · <span lang="en">${escRaw(t.brand_en)}</span>` : `${esc(t.brand_sub)}<span class="zh"> · <span lang="zh-CN">俄罗斯教育中心</span></span>`}</span></p>
<h1 class="blur-text">${words(t.hero_h1)}</h1>
<p class="hero-lead">${esc(t.hero_sub)}</p>
<div class="hero-cta">
<button type="button" class="btn lg light" data-open="">${esc(t.hero_cta)}${arrow}</button>
<a class="btn lg outline" href="#universities">${esc(t.nav.find(([h]) => h === '#universities')?.[1] || t.uni_h)}</a>
</div>
</div>
<div class="hero-art">${skyline}</div>
</div>
<div class="wrap">
<ul class="stats">${t.stats.map(([a, b], i) => `<li class="stat" style="--i:${i}">${isNum(a) ? `<b class="num" data-count="${escRaw(a)}">${escRaw(a)}</b>` : `<b class="word">${esc(a)}</b>`}<span>${esc(b)}</span></li>`).join('')}</ul>
</div>
<div class="strip">
<div class="marquee" aria-hidden="true"><ul class="track">${logoRow}</ul><ul class="track">${logoRow}</ul></div>
</div>
</section>

<section class="sec" id="programs" aria-labelledby="programs-h">
<div class="wrap">
<div class="sec-head rv"><p class="kicker">01</p><h2 id="programs-h">${esc(t.programs_h)}</h2></div>
<div class="programs">
${t.programs.map((p, i) => `<article class="prog spot rv" style="--i:${i}" id="p-${escRaw(p.id)}">
<div class="prog-top">${icon(p.id)}<span class="idx">0${i + 1}</span></div>
<h3>${esc(p.title)}</h3>
<ul class="points">${p.points.map(x => `<li>${check}<span>${esc(x)}</span></li>`).join('')}</ul>
<button type="button" class="btn ghost" data-open="${escRaw(p.dir)}">${esc(p.cta)}${arrow}</button>
</article>`).join('\n')}
</div>
</div>
</section>

<section class="why" id="why" aria-labelledby="why-h">
<div class="wrap">
<div class="sec-head rv"><p class="kicker">02</p><h2 id="why-h">${esc(t.why_h)}</h2></div>
<ol class="why-list">${t.why.map((w, i) => `<li class="rv" style="--i:${i}"><span class="big" aria-hidden="true">0${i + 1}</span><p>${esc(w)}</p></li>`).join('')}</ol>
</div>
</section>

<section class="sec" id="universities" aria-labelledby="uni-h">
<div class="wrap">
<div class="sec-head rv"><p class="kicker">03</p><h2 id="uni-h">${esc(t.uni_h)}</h2></div>
<div class="filters rv">
<p class="flabel" id="city-l">${esc(t.city_label)}</p>
<div class="chips" role="group" aria-labelledby="city-l">${t.cities.map(c => chip('city', c, count(c[0]))).join('')}</div>
<p class="flabel" id="prof-l">${esc(t.profile_label)}</p>
<div class="chips" role="group" aria-labelledby="prof-l">${t.profiles.map(p => chip('profile', p, pcount(p[0]))).join('')}</div>
</div>
<p class="result" id="uni-count" aria-live="polite" data-shown="${ui.shown}" data-unis="${ui.unis}">${ui.shown}: ${unis.length} ${ui.unis.split('|').pop()}</p>
<ul class="unis" id="unis">
${unis.map(uniCard).join('\n')}
</ul>
<div class="more-wrap"><button type="button" class="btn ghost" id="uni-more" aria-controls="unis" aria-expanded="false" data-more="${escRaw(t.uni_more)}" data-less="${escRaw(t.uni_less)}">${esc(t.uni_more)}</button></div>
<p class="empty" id="uni-empty" hidden>${esc(t.uni_empty)}</p>
</div>
</section>

<section class="sec steps" id="admission" aria-labelledby="admission-h">
<div class="wrap">
<div class="sec-head rv"><p class="kicker">04</p><h2 id="admission-h">${esc(t.admission_h)}</h2></div>
<div class="tabs rv" role="tablist" aria-labelledby="admission-h" hidden>${t.tabs.map((tab, i) =>
  `<button type="button" role="tab" id="tab-${escRaw(tab.id)}" aria-controls="panel-${escRaw(tab.id)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(tab.label)}</button>`).join('')}</div>
${t.tabs.map(tab => `<div class="panel" role="tabpanel" id="panel-${escRaw(tab.id)}" aria-labelledby="tab-${escRaw(tab.id)}" tabindex="0">
<h3 class="panel-h">${esc(tab.label)}</h3>
<div class="tl"><span class="rail" aria-hidden="true"><span class="fill"></span></span><ol class="timeline">${tab.steps.map(([h, d], i) => `<li class="rv"><span class="dot" aria-hidden="true">${i + 1}</span><div><p class="step-n">${ui.step} ${i + 1}</p><h4>${esc(h)}</h4><p>${esc(d)}</p></div></li>`).join('')}</ol></div>
</div>`).join('\n')}
</div>
</section>

${partners.length && t.partners_h ? `<section class="sec partners" id="partners" aria-labelledby="partners-h">
<div class="wrap">
<div class="sec-head rv"><p class="kicker">05</p><h2 id="partners-h">${esc(t.partners_h)}</h2></div>
<ul class="plogos">${partners.map((p, i) => `<li class="plogo spot rv" style="--i:${i}"><img src="${b}img/partners/${escRaw(encodeURIComponent(p.file))}" alt="${escRaw(p.name)}" title="${escRaw(p.name)}" loading="lazy" decoding="async"></li>`).join('')}</ul>
</div>
</section>

` : ''}<section class="sec contact" id="contact" aria-labelledby="form-h">
<div class="wrap contact-in">
<div class="contact-copy rv">
<p class="kicker">${partners.length && t.partners_h ? '06' : '05'}</p>
<h2 id="form-h">${esc(t.form_h)}</h2>
<p class="fsub">${esc(t.form_sub)}</p>
<ul class="assure">${t.why.slice(1).map(w => `<li>${check}<span>${esc(w)}</span></li>`).join('')}</ul>
</div>
<div class="formbox rv" id="formbox">
<p class="picked"></p>
<form class="lead" novalidate data-picked="${escRaw(t.picked_prefix)}" data-err-required="${esc(t.f_required)}" data-err-consent="${esc(t.f_consent_err)}" data-preview="${esc(t.f_preview)}">
<div class="fld"><label for="f-name">${esc(t.f_name)} *</label><input id="f-name" name="name" type="text" autocomplete="name" maxlength="80" required aria-describedby="e-name"><p class="err" id="e-name"></p></div>
<div class="fld"><label for="f-contact" data-default="${escRaw(t.f_contact)}">${esc(t.f_contact)} *</label><input id="f-contact" name="contact" type="text" autocomplete="tel" maxlength="80" required aria-describedby="e-contact"><p class="err" id="e-contact"></p></div>
<div class="fld dir"><label for="f-dir">${esc(t.f_dir)}</label><select id="f-dir" name="direction"><option value="">${esc(t.f_dir_any)}</option>${dirOptions}</select></div>
<div class="fld"><label class="chk"><input name="consent" type="checkbox" required aria-describedby="e-consent"> <span>${esc(t.f_consent)}</span></label><p class="err" id="e-consent"></p></div>
<p class="status" role="status" hidden></p>
<button type="submit" class="btn lg block">${esc(t.f_submit)}${arrow}</button>
</form>
<div class="ok" hidden tabindex="-1">${check}<h3>${esc(t.f_ok_h)}</h3><p>${esc(t.f_ok_p)}</p></div>
</div>
</div>
</section>
</main>

<footer class="foot">
<div class="wrap foot-in">
<p class="logo"><img class="mark" src="${b}img/r.webp" width="65" height="74" alt=""><span class="words"><b>俄罗斯教育中心</b><span>${escRaw(t.brand_en)}</span></span></p>
<div class="foot-meta">
<p>${partnerBtn('footlink')}</p>
<p>${esc(t.company)}</p>
<p>${esc(t.address)}</p>
<p>${esc(t.year)}</p>
</div>
</div>
</footer>
</div>

<div class="sticky" id="sticky"><button type="button" class="btn lg block" data-open="">${esc(t.sticky)}</button></div>

<dialog class="modal" id="modal" aria-labelledby="modal-h">
<div class="modal-card">
<button type="button" class="x" id="modal-x" aria-label="${esc(t.close)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
<h2 id="modal-h">${esc(t.form_h)}</h2>
<p class="fsub">${esc(t.form_sub)}</p>
<div class="modal-body"></div>
</div>
</dialog>
</body>
</html>
`;
}
