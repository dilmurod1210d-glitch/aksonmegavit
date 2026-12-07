// Статические страницы сайта. Данные (товары, категории, планируемые продукты)
// подставляются при сборке, поэтому страницы работают и без JavaScript.
// Каждая функция получает язык (kr / uz / ru, см. build/i18n.mjs) и данные.
import { page, esc, ICON, PHONES, address, catalogUrl, productCard, settings, cfgText, phoneNote } from './layout.mjs';
import { L, href, dataText, productPath, LANG_ORDER, productName } from './i18n.mjs';
import { categoryArt } from './illustrations.mjs';

const count = (lang, n) => L(lang)(`${n} та маҳсулот`, `${n} ${ruPlural(n, 'товар', 'товара', 'товаров')}`);
function ruPlural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? few : many;
}
// Один и тот же адрес на всех языках — для hreflang и переключателя языка.
export const alternatesOf = path => Object.fromEntries(LANG_ORDER.map(l => [l, href(l, path)]));

const phoneButtons = lang => PHONES.filter(ph => lang || !ph[2].label).map(([tel, l, p], i) => `<a class="btn ${i === 0 ? 'btn-primary' : 'btn-outline'}" href="tel:${tel}">${i === 0 ? ICON.phone : ''}${l}${lang && phoneNote(lang, p) ? ` · ${esc(phoneNote(lang, p))}` : ''}</a>`).join('')
  + (settings().telegram ? `<a class="btn btn-outline" href="${esc(settings().telegram)}" target="_blank" rel="noopener">${ICON.send}Telegram</a>` : '');
const paragraphs = text => String(text).trim().split(/\n\s*\n/).map(p => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
const ctaBand = (title, text) => `<section class="section"><div class="container"><div class="cta-band"><div><h2>${title}</h2><p>${text}</p></div><div class="cta-phones">${phoneButtons()}</div></div></div></section>`;
export const crumbs = (lang, items) => `<nav class="breadcrumb" aria-label="${L(lang)('Йўл', 'Навигация')}">${items.map(([link, label], i) => (i ? '<span aria-hidden="true">/</span>' : '') + (link ? `<a href="${link}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`)).join('')}</nav>`;
const img800 = p => p && p.image ? '/' + esc(p.srcset && p.srcset.includes('-800.webp') ? p.image.replace(/\.[a-z0-9]+$/i, '-800.webp') : p.image) : '';
const cat = (lang, c) => esc(dataText(lang, c.name, 'category'));

// Летающие вокруг упаковок элементы витрины: капсулы, таблетки, листики, капли.
// Цвет — от фона сцены (--c), часть размыта для глубины. Только украшение.
// Фон витрины — один спокойный голубой, не меняется при смене упаковки (просьба заказчика).
const SHOW_COLOR = '#3ba7f0';
const capsule = '<svg viewBox="0 0 60 24"><rect x="1" y="1" width="58" height="22" rx="11" fill="#fff"/><path d="M30 1h18a11 11 0 0 1 0 22H30z" fill="var(--ink-c)"/><rect x="6" y="5" width="16" height="4" rx="2" fill="#fff" opacity=".7"/></svg>';
const tablet = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff"/><circle cx="20" cy="20" r="14" fill="none" stroke="var(--ink-c)" stroke-opacity=".18" stroke-width="2"/><path d="M8 20h24" stroke="var(--ink-c)" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"/></svg>';
const leaf = '<svg viewBox="0 0 48 48"><path d="M8 40C8 18 22 6 42 6c0 22-12 34-34 34z" fill="var(--ink-c)" opacity=".75"/><path d="M10 38C20 28 28 20 36 12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>';
const drop = '<svg viewBox="0 0 32 44"><path d="M16 2C9 14 3 21 3 29a13 13 0 0 0 26 0C29 21 23 14 16 2z" fill="#fff" opacity=".85"/><path d="M10 30a6 6 0 0 0 5 6" stroke="var(--ink-c)" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>';
const DECO = [['d1', capsule], ['d2', tablet], ['d3', leaf], ['d4', drop], ['d5', capsule], ['d6', leaf], ['d7', tablet], ['d8', drop]].map(([k, svg]) => `<span class="${k}">${svg}</span>`).join('');

// Кўп бериладиган саволлар (бош саҳифа). Жавоблар фақат сайтдаги маълумотга таянади,
// тиббий маслаҳат йўқ — буклет ва шифокорга йўналтиради.
const FAQ = [
  ['БАД нима, у дорими?', 'Что такое БАД, это лекарство?',
   'Биологик фаол қўшимча (БАД) дори воситаси эмас. У кундалик овқатланишни тўлдириш ва организмни қўллаб-қувватлаш учун қўлланади.',
   'Биологически активная добавка (БАД) не является лекарственным средством. Она дополняет ежедневное питание и помогает поддерживать организм.'],
  ['Қўлланиш йўриқномасини қаердан топаман?', 'Где найти инструкцию по применению?',
   'Каталогдаги ҳар бир маҳсулот саҳифасида қадоқ сурати ва асл буклет бор — уни очиб ёки юклаб олиб ўқишингиз мумкин.',
   'На странице каждого продукта в каталоге есть фото упаковки и оригинальная инструкция — её можно открыть или скачать.'],
  ['Болаларга ёки ҳомиладорларга берса бўладими?', 'Можно ли детям или беременным?',
   'Ҳар бир маҳсулотнинг ёш чеклови ва қарши кўрсатмалари буклетда ёзилган. Қўллашдан олдин буклетни ўқинг ва шифокор билан маслаҳатлашинг.',
   'Возрастные ограничения и противопоказания каждого продукта указаны в инструкции. Перед применением прочитайте её и проконсультируйтесь с врачом.'],
  ['Маҳсулотни қаердан сотиб олсам бўлади?', 'Где купить продукцию?',
   'Яқин атрофдаги дорихоналардан сўранг. Топа олмасангиз, бизга қўнғироқ қилинг — қаердан олиш мумкинлигини айтамиз.',
   'Спросите в ближайших аптеках. Если не нашли — позвоните нам, подскажем, где можно приобрести.'],
  ['Нархларни қаердан билсам бўлади?', 'Как узнать цены?',
   'Нархлар бўйича телефон орқали маълумот берамиз.',
   'Информацию о ценах предоставляем по телефону.'],
  ['Дорихона ёки дистрибьютор сифатида ҳамкорлик қилсак бўладими?', 'Как стать партнёром — аптеке или дистрибьютору?',
   'Ҳа. Қўнғироқ қилинг — шартлар, нархлар ва етказиб бериш бўйича маълумот берамиз. Батафсил: «Ҳамкорлар учун» саҳифаси.',
   'Да. Позвоните — расскажем об условиях, ценах и доставке. Подробнее — на странице «Партнёрам».'],
  ['Корхона қачондан бери ишлайди?', 'Как давно работает компания?',
   'Akson ва Megavit корхоналари 2017 йилда Андижон шаҳрида ташкил этилган.',
   'Предприятия Akson и Megavit основаны в 2017 году в городе Андижан.']
];
const faqItems = lang => FAQ.map(([qk, qr, ak, ar]) => ({ q: L(lang)(qk, qr), a: L(lang)(ak, ar) }));
const faqSection = lang => { const t = L(lang); return `<section class="section faq" style="padding-top:0"><div class="container">
<div class="section-head"><div><h2>${t('Кўп бериладиган саволлар', 'Частые вопросы')}</h2><p>${t('Жавоб топилмаса — қўнғироқ қилинг', 'Не нашли ответ — позвоните нам')}</p></div><a class="link-arrow" href="${href(lang, '/partners.html')}">${t('Ҳамкорлар учун', 'Партнёрам')} ${ICON.arrow}</a></div>
<div class="faq-list">${faqItems(lang).map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
</div></section>`; };

export function home(lang, d) {
  const t = L(lang);
  const { products, categories, byCat, planned } = d;
  // Витрина на главной (в стиле «карусель упаковок»): товары из разных категорий по очереди
  // (до 3 из каждой). Фон сцены — главный цвет упаковки (p.color из сборки), иначе цвет категории.
  const show = [];
  for (let round = 0; round < 3; round++) for (const c of categories) { const p = byCat[c.name].filter(x => x.image)[round]; if (p) show.push(p); }
  const TONE = { 1: '#ef3e4a', 2: '#0fb385', 3: '#d946ef', 4: '#2f8cff', 5: '#8b5cf6' };
  const color = p => p.color || TONE[p.tone] || '#8b5cf6';
  const srcset = p => esc(p.srcset.replace(/(^|, )assets\//g, '$1/assets/'));
  const offset = i => { let d = i; if (d > show.length / 2) d -= show.length; return Math.max(-4, Math.min(4, d)); };
  const num = i => String(i + 1).padStart(2, '0');
  const firstOf = Object.fromEntries(categories.map(c => [c.name, show.findIndex(p => p.category === c.name)]));
  // Бош экран «дорихона» услубида: қидирув ва тоифа плиткалари (расм-иллюстрация, маҳсулот сурати эмас — заказчик илтимоси).
  const hubCats = [...categories].sort((x, y) => byCat[y.name].length - byCat[x.name].length);
  // Ҳаракатланувчи эълонлар белбоғи (Akmalfarm услубида). Матнлар фақат сайтдаги аниқ маълумотдан.
  // «Маҳсулот топилмадими?» эълони учун алоҳида рақам (заказчик кўрсатмаси).
  const HELP_TEL = '+998975840000', HELP_LABEL = '97 584 00 00';
  const promos = [
    ['pc-navy', t('Асл буклет — ҳар бир маҳсулотда', 'Оригинальная инструкция — у каждого продукта'), t('Қадоқ сурати ва қўлланиш йўриқномаси бир жойда', 'Фото упаковки и инструкция в одном месте'), href(lang, '/catalog.html'), t('Каталогга ўтиш', 'В каталог'), '<b>PDF</b>'],
    ['pc-light', t('Маҳсулот топилмадими? Қўнғироқ қилинг', 'Не нашли продукт? Позвоните'), t('Маҳсулотлар ва буюртма бўйича маслаҳат берамиз', 'Проконсультируем по продуктам и заказу'), `tel:${HELP_TEL}`, HELP_LABEL, ICON.phone],
    ['pc-red', t(`${products.length} та маҳсулот`, `${products.length} ${ruPlural(products.length, 'продукт', 'продукта', 'продуктов')}`), t(`${categories.length} тоифа: сироплардан порошокларгача`, `${categories.length} категорий: от сиропов до порошков`), href(lang, '/catalog.html'), t('Барчасини кўриш', 'Смотреть все'), `<b>${products.length}</b>`],
    ['pc-green', t('Дорихоналар ва дистрибьюторлар учун', 'Аптекам и дистрибьюторам'), t('Ҳамкорлик шартлари, нарх ва етказиб бериш', 'Условия сотрудничества, цены и доставка'), href(lang, '/partners.html'), t('Батафсил', 'Подробнее'), ICON.arrow],
    ...(planned.length ? [['pc-violet', t('Тез орада', 'Скоро'), t(`${planned.length} та янги маҳсулот ишлаб чиқариш режасида`, `${planned.length} ${ruPlural(planned.length, 'новый продукт', 'новых продукта', 'новых продуктов')} в плане производства`), href(lang, '/planned.html'), t('Кўриш', 'Смотреть'), `<b>+${planned.length}</b>`]] : []),
    ['pc-amber', t('2017 йилдан буён', 'С 2017 года'), t('Akson ва Megavit — Андижон шаҳри', 'Akson и Megavit — г. Андижан'), href(lang, '/about.html'), t('Биз ҳақимизда', 'О компании'), '<b>2017</b>']
  ];
  const main = `
<section class="hub"><div class="container">
<div class="hub-top"><h1>${t('Нима қидиряпсиз?', 'Что вы ищете?')}</h1>
<form class="hub-search" action="${href(lang, '/catalog.html')}" method="get" role="search"><label class="sr-only" for="hub-q">${t('Маҳсулот номи', 'Название продукта')}</label><input id="hub-q" name="q" type="search" placeholder="${t('Маҳсулот номи…', 'Название продукта…')}" autocomplete="off"><button type="submit">${t('Қидириш', 'Найти')}</button></form></div>
<div class="hub-grid">${hubCats.map(c => `<a class="hub-tile" data-tone="${c.tone}" href="${esc(catalogUrl(lang, c))}"><strong>${cat(lang, c)}</strong><span>${count(lang, byCat[c.name].length)}</span>${categoryArt(c.key)}</a>`).join('')}<a class="hub-tile hub-all" href="${href(lang, '/catalog.html')}"><strong>${t('Барча маҳсулотлар', 'Все продукты')}</strong><span>${count(lang, products.length)}</span><i aria-hidden="true">${ICON.arrow}</i></a></div>
</div></section>
<section class="promo" data-promo aria-roledescription="${t('карусель', 'карусель')}" aria-label="${t('Эълонлар', 'Объявления')}"><div class="container"><div class="promo-view"><div class="promo-track">${promos.map(([cls, title, text, link, btn, icon]) => `<a class="promo-card ${cls}" href="${link}"><strong>${title}</strong><p>${text}</p><span class="promo-btn">${btn}</span><span class="promo-ico" aria-hidden="true">${icon}</span></a>`).join('')}</div></div></div></section>

<section class="section intro"><div class="container intro-grid">
<div><span class="eyebrow">Akson Megavit pharmaceutical</span><p class="lead">${t('Akson ва Megavit биологик фаол қўшимчалари: сироплар, спрейлар, таблетка ва капсулалар. Ҳар бир маҳсулотнинг сурати ва асл буклети — бир жойда.', 'Биологически активные добавки Akson и Megavit: сиропы, спреи, таблетки и капсулы. Фото и оригинальная инструкция каждого продукта — в одном месте.')}</p>
<div class="hero-actions"><a class="btn btn-primary" href="${href(lang, '/catalog.html')}">${t('Каталогни очиш', 'Открыть каталог')} ${ICON.arrow}</a><a class="btn btn-outline" href="tel:${PHONES[0][0]}">${ICON.phone}${t('Қўнғироқ қилиш', 'Позвонить')}</a></div></div>
<div class="stats"><div><strong>${products.length}</strong><span>${t('маҳсулот', 'продуктов')}</span></div><div><strong>${categories.length}</strong><span>${t('тоифа', 'категорий')}</span></div><div><strong>2017</strong><span>${t('йилдан буён', 'год основания')}</span></div></div>
</div></section>

<section class="section" style="padding-top:0"><div class="container">
<div class="section-head"><div><h2>${t('Каталогдан', 'Из каталога')}</h2><p>${t('Ҳар бир маҳсулот саҳифасида сурат ва асл қўлланиш буклети', 'На странице каждого продукта — фото и оригинальная инструкция')}</p></div><a class="link-arrow" href="${href(lang, '/catalog.html')}">${t('Каталогни очиш', 'Открыть каталог')} ${ICON.arrow}</a></div>
<div class="product-grid">${products.slice(0, 8).map(p => productCard(lang, p)).join('')}</div>
</div></section>

<section class="section" style="padding-top:0"><div class="container"><div class="panel split">
<div><div class="big-number">2017</div><p class="muted" style="margin-top:8px">${t('йилдан буён', 'год основания')}</p></div>
<div><span class="eyebrow">${t('Биз ҳақимизда', 'О компании')}</span><h2 style="margin:12px 0 14px">${t('Akson ва Megavit', 'Akson и Megavit')}</h2><p class="lead">${t('Корхоналаримиз 2017 йилда ташкил этилган. Фаолиятимиз юқори технологиялар асосида сифатли биологик фаол қўшимчалар ишлаб чиқаришга қаратилган.', 'Наши предприятия основаны в 2017 году. Мы производим качественные биологически активные добавки на основе современных технологий.')}</p><a class="link-arrow" href="${href(lang, '/about.html')}">${t('Батафсил', 'Подробнее')} ${ICON.arrow}</a></div>
</div></div></section>

${planned.length ? `<section class="section" style="padding-top:0"><div class="container">
<div class="section-head"><div><h2>${t('Тез орада', 'Скоро')}</h2><p>${t(`${planned.length} та янги маҳсулот ишлаб чиқариш режасида`, `${planned.length} ${ruPlural(planned.length, 'новый продукт', 'новых продукта', 'новых продуктов')} в плане производства`)}</p></div><a class="link-arrow" href="${href(lang, '/planned.html')}">${t('Барчасини кўриш', 'Смотреть все')} ${ICON.arrow}</a></div>
<div class="planned-grid">${planned.slice(0, 4).map(p => `<a class="planned-card" href="${href(lang, '/planned.html')}"><div class="photo"><span class="badge">${t('Режада', 'В плане')}</span>${p.image ? `<img src="/${esc(p.image)}" alt="${esc(productName(lang, p))} — ${t('қадоқ макети', 'макет упаковки')}" loading="lazy">` : ''}</div><div class="card-text"><h3>${esc(productName(lang, p))}</h3><span>${esc(dataText(lang, p.subtitle || '', 'form'))}</span></div></a>`).join('')}</div>
</div></section>` : ''}

${faqSection(lang)}

${ctaBand(t('Маҳсулотлар бўйича савол борми?', 'Есть вопросы о продуктах?'), t('Қўнғироқ қилинг — маҳсулот, буюртма ва ҳамкорлик бўйича маслаҳат берамиз.', 'Позвоните — проконсультируем по продуктам, заказу и сотрудничеству.'))}`;
  return page({
    lang, main, categories, alternates: alternatesOf('/'), scripts: ['/home.js'],
    title: t('Akson Megavit pharmaceutical — биологик фаол қўшимчалар каталоги', 'Akson Megavit pharmaceutical — каталог биологически активных добавок'),
    description: t(`Akson ва Megavit: ${products.length} та маҳсулот, суратлар ва асл буклетлар. Сироплар, спрейлар, таблетка ва капсулалар. Андижон шаҳри.`, `Akson и Megavit: ${products.length} ${ruPlural(products.length, 'продукт', 'продукта', 'продуктов')}, фото и оригинальные инструкции. Сиропы, спреи, таблетки и капсулы. г. Андижан.`),
    extraHead: '<meta name="google-site-verification" content="rc_0PQZARM8L6S0S4vxCwKoDF6_xHoZhAECoESH31I8">\n',
    ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Akson Megavit', url: 'https://aksonmegavit.uz' + href(lang, '/'), inLanguage: lang === 'ru' ? 'ru' : lang === 'uz' ? 'uz-Latn' : 'uz-Cyrl' },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqItems(lang).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }]
  });
}

export function catalog(lang, d) {
  const t = L(lang);
  const { products, categories, byCat } = d;
  // Поиск по названию на всех трёх вариантах написания и по адресу страницы (латиница).
  const search = p => esc([p.name, productName('uz', p), p.slug, p.form, p.brand, dataText(lang, p.category, 'category')].filter(Boolean).join(' ').toLocaleLowerCase().replace(/ё/g, 'е').replace(/[ʻʼ']/g, ''));
  const main = `<div class="container">
${crumbs(lang, [[href(lang, '/'), t('Бош саҳифа', 'Главная')], ['', t('Маҳсулотлар каталоги', 'Каталог продуктов')]])}
<div class="catalog-head"><div><h1>${t('Маҳсулотлар каталоги', 'Каталог продуктов')}</h1></div><span class="count">${count(lang, products.length)} · ${t(`${categories.length} тоифа`, `${categories.length} ${ruPlural(categories.length, 'категория', 'категории', 'категорий')}`)}</span></div>
<div class="catalog-tools">
<label class="search">${ICON.search}<span class="visually-hidden">${t('Маҳсулот номи бўйича қидириш', 'Поиск по названию')}</span><input id="search" type="search" placeholder="${t('Маҳсулот номини киритинг…', 'Введите название продукта…')}" autocomplete="off"></label>
<div class="chips" role="group" aria-label="${t('Тоифалар', 'Категории')}"><button type="button" data-filter="" aria-pressed="true">${t('Барчаси', 'Все')}<span>${products.length}</span></button>${categories.map(c => `<button type="button" data-tone="${c.tone}" data-filter="${c.key}" data-name="${esc(c.name)}" aria-pressed="false">${cat(lang, c)}<span>${byCat[c.name].length}</span></button>`).join('')}<a href="${href(lang, '/planned.html')}">${t('Режадаги маҳсулотлар', 'Планируемые продукты')}</a></div>
</div>
<div class="results"><span id="result-count" role="status" data-template="${esc(lang === 'ru' ? 'Найдено: {n}' : t('{n} та маҳсулот', ''))}">${count(lang, products.length)}</span><button type="button" id="reset" hidden>${t('Филтрни тозалаш', 'Сбросить фильтр')} ×</button></div>
<div id="grid">${categories.map(c => `<section class="product-category" data-tone="${c.tone}" data-category="${c.key}" aria-label="${cat(lang, c)}"><div class="category-heading"><h2>${cat(lang, c)}</h2><span class="category-count">${count(lang, byCat[c.name].length)}</span></div><div class="product-grid">${byCat[c.name].map(p => productCard(lang, p, { attrs: ` data-search="${search(p)}"` })).join('')}</div></section>`).join('')}</div>
<div class="empty" id="empty" hidden>${t('Маҳсулот топилмади. Бошқа ном билан қидириб кўринг.', 'Ничего не найдено. Попробуйте другое название.')}</div>
<div class="notice" style="margin:32px 0 16px">${ICON.info}<p>${t('Ҳар бир маҳсулотнинг асл йўриқномаси унинг саҳифасида. Қўллашдан олдин йўриқнома билан танишинг ва мутахассис билан маслаҳатлашинг.', 'Оригинальная инструкция каждого продукта — на его странице. Перед применением ознакомьтесь с инструкцией и проконсультируйтесь со специалистом.')}</p></div>
</div>`;
  return page({
    lang, main, categories, alternates: alternatesOf('/catalog'), active: 'catalog', scripts: ['/catalog.js'],
    title: t('Маҳсулотлар каталоги — Akson Megavit', 'Каталог продуктов — Akson Megavit'),
    description: t(`Akson ва Megavit маҳсулотлари: ${products.length} та биологик фаол қўшимча. Ном бўйича қидирув, тоифалар, суратлар ва буклетлар.`, `Продукты Akson и Megavit: ${products.length} БАД. Поиск по названию, категории, фото и инструкции.`),
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: 'https://aksonmegavit.uz' + productPath(lang, p.slug), name: productName(lang, p) })) }]
  });
}

export function about(lang, d) {
  const t = L(lang);
  const { products, categories } = d;
  const main = `<div class="container">
${crumbs(lang, [[href(lang, '/'), t('Бош саҳифа', 'Главная')], ['', t('Биз ҳақимизда', 'О компании')]])}
<section class="hero" style="padding-top:24px"><div class="hero-grid">
<div><span class="eyebrow">Akson Megavit pharmaceutical</span><h1>${t('Биз ҳақимизда', 'О компании')}</h1><p class="lead">${t('Akson ва Megavit корхоналари 2017 йилда ташкил этилган. Фаолиятимиз мижозлар учун юқори технологиялар асосида сифатли биологик фаол қўшимчалар ишлаб чиқаришга қаратилган.', 'Предприятия Akson и Megavit основаны в 2017 году. Наша деятельность — производство качественных биологически активных добавок на основе современных технологий.')}</p>
<div class="hero-actions"><a class="btn btn-primary" href="${href(lang, '/catalog.html')}">${t('Маҳсулотлар билан танишиш', 'Смотреть продукты')} ${ICON.arrow}</a></div></div>
<div class="panel"><div class="big-number">2017</div><p class="muted" style="margin:8px 0 24px">${t('йилдан буён', 'год основания')}</p><div class="stats" style="margin-top:0"><div><strong>${products.length}</strong><span>${t('маҳсулот', 'продуктов')}</span></div><div><strong>${categories.length}</strong><span>${t('тоифа', 'категорий')}</span></div><div><strong>2</strong><span>${t('бренд', 'бренда')}</span></div></div></div>
</div></section>
<div class="feature-list" style="margin-bottom:24px">
<div class="feature">${ICON.flask}<h3>${t('Мақсадимиз', 'Наша цель')}</h3><p>${t('Мижозларга сифатли, юқори технологиялар асосида ишлаб чиқарилган биологик фаол қўшимчаларни тақдим этиш.', 'Предлагать клиентам качественные биологически активные добавки, произведённые по современным технологиям.')}</p></div>
<div class="feature">${ICON.doc}<h3>${t('Очиқ маълумот', 'Открытая информация')}</h3><p>${t('Ҳар бир маҳсулотнинг сурати ва асл қўлланиш буклети каталогда эълон қилинган.', 'Фото и оригинальная инструкция каждого продукта опубликованы в каталоге.')}</p></div>
<div class="feature">${ICON.pin}<h3>${t('Манзилимиз', 'Наш адрес')}</h3><p>${address(lang)}. ${t('Саволлар бўйича телефон орқали боғланинг.', 'По вопросам звоните по телефону.')}</p></div>
</div>
</div>
${ctaBand(t('Биз билан боғланинг', 'Свяжитесь с нами'), t('Маҳсулотлар, буюртма ва ҳамкорлик бўйича саволларга жавоб берамиз.', 'Ответим на вопросы о продуктах, заказе и сотрудничестве.'))}`;
  return page({
    lang, main, categories, alternates: alternatesOf('/about'), active: 'about',
    title: t('Биз ҳақимизда — Akson Megavit pharmaceutical', 'О компании — Akson Megavit pharmaceutical'),
    description: t('Akson ва Megavit корхоналари 2017 йилда ташкил этилган. Биологик фаол қўшимчалар ишлаб чиқариш. Андижон вилояти, Андижон шаҳри.', 'Предприятия Akson и Megavit основаны в 2017 году. Производство биологически активных добавок. Андижанская область, г. Андижан.')
  });
}

export function plannedPage(lang, d) {
  const t = L(lang);
  const { planned, categories } = d;
  const main = `<div class="container">
${crumbs(lang, [[href(lang, '/'), t('Бош саҳифа', 'Главная')], ['', t('Режадаги маҳсулотлар', 'Планируемые продукты')]])}
<div class="catalog-head"><div><span class="eyebrow">${t('Келгуси маҳсулотлар', 'Будущие продукты')}</span><h1 style="margin-top:12px">${t('Ишлаб чиқариш режасидаги маҳсулотлар', 'Продукты в плане производства')}</h1></div><span class="count">${count(lang, planned.length)}</span></div>
<div class="notice">${ICON.clock}<p>${t(`Ушбу ${planned.length} та маҳсулотнинг ишлаб чиқарилиши режалаштирилган. Ишлаб чиқариш бошланиш санаси ҳали эълон қилинмаган.`, `Производство этих продуктов (${planned.length}) запланировано. Дата начала производства пока не объявлена.`)}</p></div>
<div class="planned-grid">${planned.map(p => { const name = esc(productName(lang, p)); return `<article class="planned-card"><div class="photo"><span class="badge">${t('Режада', 'В плане')}</span>${p.image ? `<img src="/${esc(p.image)}" alt="${name} — ${t('қадоқ макети', 'макет упаковки')}" loading="lazy">` : ''}</div><div class="card-text"><h2 style="font-size:16px">${name}</h2><span>${esc(dataText(lang, p.subtitle || '', 'form'))}</span>${p.image ? `<button type="button" data-viewer="/${esc(p.image)}" data-title="${name}">${t('Қадоқ макетини кўриш', 'Смотреть макет упаковки')}</button>` : ''}</div></article>`; }).join('')}</div>
</div>
<dialog class="viewer" id="viewer" data-alt="${t('қадоқ макети', 'макет упаковки')}"><div class="viewer-head"><h2 id="viewer-title"></h2><button type="button" class="icon-btn" id="viewer-close" aria-label="${t('Ёпиш', 'Закрыть')}">${ICON.close}</button></div><div class="viewer-body"><img id="viewer-img" alt=""><p style="margin-top:12px"><a id="viewer-link" target="_blank" rel="noopener">${t('Суратни катта ҳажмда очиш', 'Открыть изображение в полном размере')}</a></p></div></dialog>`;
  return page({
    lang, main, categories, alternates: alternatesOf('/planned'), active: 'planned', scripts: ['/planned.js'],
    title: t('Ишлаб чиқариш режасидаги маҳсулотлар — Akson Megavit', 'Продукты в плане производства — Akson Megavit'),
    description: t(`Akson Megavit ишлаб чиқариш режасидаги ${planned.length} та маҳсулот ва уларнинг қадоқ макетлари.`, `Продукты Akson Megavit в плане производства (${planned.length}) и макеты их упаковки.`)
  });
}

export function contacts(lang, d) {
  const t = L(lang), s = settings();
  const hours = cfgText(lang, 'hours');
  const map = s.map && s.map.lat != null ? s.map : null;
  const mapBox = map ? `<div class="map"><iframe title="${t('Харита', 'Карта')}" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${map.lng - 0.006}%2C${map.lat - 0.004}%2C${map.lng + 0.006}%2C${map.lat + 0.004}&amp;layer=mapnik&amp;marker=${map.lat}%2C${map.lng}"></iframe><p><a href="https://yandex.uz/maps/?pt=${map.lng},${map.lat}&amp;z=17&amp;l=map" target="_blank" rel="noopener">${t('Яндекс Харитада очиш', 'Открыть в Яндекс Картах')} ↗</a> · <a href="https://www.google.com/maps?q=${map.lat},${map.lng}" target="_blank" rel="noopener">Google Maps ↗</a></p></div>` : '';
  const main = `<div class="container">
${crumbs(lang, [[href(lang, '/'), t('Бош саҳифа', 'Главная')], ['', t('Алоқа', 'Контакты')]])}
<div class="catalog-head"><div><h1>${t('Алоқа', 'Контакты')}</h1><p class="lead" style="margin-top:12px">${t('Маҳсулотлар, буюртма ва ҳамкорлик бўйича саволларга жавоб берамиз.', 'Ответим на вопросы о продуктах, заказе и сотрудничестве.')}</p></div></div>
<div class="contact-grid">
<section class="panel"><h2>${t('Телефонлар', 'Телефоны')}</h2><ul class="contact-list">${PHONES.map(([tel, l, p]) => `<li><a class="contact-phone" href="tel:${tel}">${ICON.phone}${l}</a>${phoneNote(lang, p) ? `<span class="muted">${esc(phoneNote(lang, p))}</span>` : ''}</li>`).join('')}</ul>
${s.telegram || s.email ? `<h2 style="margin-top:28px">${t('Ёзиш', 'Написать')}</h2><ul class="contact-list">${s.telegram ? `<li><a class="contact-phone" href="${esc(s.telegram)}" target="_blank" rel="noopener">${ICON.send}Telegram</a></li>` : ''}${s.email ? `<li><a class="contact-phone" href="mailto:${esc(s.email)}">${ICON.mail}${esc(s.email)}</a></li>` : ''}</ul>` : ''}</section>
<section class="panel"><h2>${t('Манзил', 'Адрес')}</h2><p class="lead">${esc(address(lang))}</p>${hours ? `<p><strong>${t('Иш вақти', 'Время работы')}:</strong> ${esc(hours)}</p>` : ''}${mapBox}</section>
</div>
<div class="notice" style="margin:24px 0">${ICON.info}<p>${t('Дорихоналар ва дистрибьюторлар учун алоҳида саҳифа бор:', 'Для аптек и дистрибьюторов есть отдельная страница:')} <a href="${href(lang, '/partners.html')}">${t('Ҳамкорлар учун', 'Партнёрам')}</a>.</p></div>
</div>`;
  return page({
    lang, main, categories: d.categories, alternates: alternatesOf('/contacts'), active: 'contacts',
    title: t('Алоқа — Akson Megavit', 'Контакты — Akson Megavit'),
    description: t(`Akson Megavit билан боғланиш: ${PHONES.map(p => p[1]).join(', ')}. ${address('kr')}.`, `Связаться с Akson Megavit: ${PHONES.map(p => p[1]).join(', ')}. ${address('ru')}.`),
    ld: [{ '@context': 'https://schema.org', '@type': 'ContactPage', name: t('Алоқа', 'Контакты'), url: 'https://aksonmegavit.uz' + href(lang, '/contacts') }]
  });
}

export function partners(lang, d) {
  const t = L(lang);
  const terms = cfgText(lang, 'partners');
  const main = `<div class="container">
${crumbs(lang, [[href(lang, '/'), t('Бош саҳифа', 'Главная')], ['', t('Ҳамкорлар учун', 'Партнёрам')]])}
<section class="hero" style="padding-top:24px"><div class="hero-grid">
<div><span class="eyebrow">${t('Дорихоналар ва дистрибьюторлар учун', 'Для аптек и дистрибьюторов')}</span><h1>${t('Ҳамкорлик', 'Сотрудничество')}</h1><p class="lead">${t('Akson ва Megavit маҳсулотларини дорихонангиз ёки тармоғингизга олмоқчимисиз? Қўнғироқ қилинг — шартлар, нархлар ва етказиб бериш бўйича маълумот берамиз.', 'Хотите добавить продукты Akson и Megavit в свою аптеку или сеть? Позвоните — расскажем об условиях, ценах и доставке.')}</p>
<div class="hero-actions"><a class="btn btn-primary" href="tel:${PHONES[0][0]}">${ICON.phone}${PHONES[0][1]}</a>${settings().telegram ? `<a class="btn btn-outline" href="${esc(settings().telegram)}" target="_blank" rel="noopener">${ICON.send}Telegram</a>` : ''}<a class="btn btn-outline" href="${href(lang, '/catalog.html')}">${t('Каталогни кўриш', 'Смотреть каталог')}</a></div></div>
<div class="panel"><div class="stats" style="margin-top:0;border:0;padding:0"><div><strong>${d.products.length}</strong><span>${t('маҳсулот', 'продуктов')}</span></div><div><strong>${d.categories.length}</strong><span>${t('тоифа', 'категорий')}</span></div><div><strong>${d.planned.length}</strong><span>${t('янги маҳсулот режада', 'новых в плане')}</span></div></div></div>
</div></section>
<div class="feature-list" style="margin-top:0">
<div class="feature">${ICON.flask}<h3>${t('Ишлаб чиқарувчидан', 'От производителя')}</h3><p>${t('Akson ва Megavit маҳсулотлари — биологик фаол қўшимчалар, сироплардан порошокларгача.', 'Продукты Akson и Megavit — биологически активные добавки: от сиропов до порошков.')}</p></div>
<div class="feature">${ICON.doc}<h3>${t('Тайёр маълумот', 'Готовая информация')}</h3><p>${t('Ҳар бир маҳсулотнинг сурати ва асл буклети сайтда — харидорга кўрсатиш учун қулай.', 'Фото и оригинальная инструкция каждого продукта на сайте — удобно показать покупателю.')}</p></div>
<div class="feature">${ICON.truck}<h3>${t('Шартлар бўйича', 'Об условиях')}</h3><p>${t('Минимал буюртма, нарх ва етказиб бериш бўйича телефон орқали маслаҳат берамиз.', 'Минимальный заказ, цены и доставку уточняйте по телефону.')}</p></div>
</div>
${terms ? `<section class="product-text" style="margin-top:40px"><h2>${t('Ҳамкорлик шартлари', 'Условия сотрудничества')}</h2>${paragraphs(terms)}</section>` : ''}
</div>
${ctaBand(t('Ҳамкор бўлинг', 'Станьте партнёром'), t('Қўнғироқ қилинг — ҳамкорлик шартлари бўйича маслаҳат берамиз.', 'Позвоните — расскажем об условиях сотрудничества.'))}`;
  return page({
    lang, main, categories: d.categories, alternates: alternatesOf('/partners'), active: 'partners',
    title: t('Дорихоналар ва дистрибьюторлар учун — Akson Megavit', 'Аптекам и дистрибьюторам — Akson Megavit'),
    description: t('Akson ва Megavit маҳсулотлари бўйича ҳамкорлик: дорихоналар ва дистрибьюторлар учун шартлар ва алоқа.', 'Сотрудничество с Akson и Megavit: условия и контакты для аптек и дистрибьюторов.')
  });
}

// GitHub Pages показывает один 404.html на весь сайт — делаем его на трёх языках сразу.
export function notFound(lang, d) {
  const block = l => { const t = L(l); return `<div lang="${l === 'ru' ? 'ru' : l === 'uz' ? 'uz-Latn' : 'uz-Cyrl'}" style="margin-bottom:32px"><h${l === 'kr' ? 1 : 2}>${t('Саҳифа топилмади', 'Страница не найдена')}</h${l === 'kr' ? 1 : 2}><p class="lead">${t('Бу манзилда саҳифа йўқ ёки у кўчирилган.', 'По этому адресу страницы нет, или она перемещена.')}</p><div class="hero-actions"><a class="btn btn-primary" href="${href(l, '/catalog.html')}">${t('Маҳсулотлар каталоги', 'Каталог продуктов')} ${ICON.arrow}</a><a class="btn btn-outline" href="${href(l, '/')}">${t('Бош саҳифа', 'Главная')}</a></div></div>`; };
  const main = `<div class="container not-found"><span class="eyebrow">404</span>${LANG_ORDER.map(block).join('')}</div>`;
  return page({ lang, main, categories: d.categories, alternates: alternatesOf('/'), noindex: true, title: 'Саҳифа топилмади / Sahifa topilmadi / Страница не найдена — Akson Megavit', description: '404' });
}
