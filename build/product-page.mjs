// Страница товара на общем каркасе (build/layout.mjs):
// /mahsulot/<slug>/, /uz/mahsulot/<slug>/, /ru/product/<slug>/.
import { page, esc, SITE, ICON, PHONES, CFG, phoneLabel, catalogUrl, productCard } from './layout.mjs';
import { L, href, dataText, productPath, LANG_ORDER, productName } from './i18n.mjs';
import { crumbs } from './pages.mjs';
import { presentationPath } from './presentation.mjs';

// Текст из админки: пустая строка — новый абзац, перенос строки — <br>.
// Вид продукта для заголовка страницы: [узбекский, русский]
const TITLE_MAX = 70; // длиннее Google обрезает в выдаче
const DESC_MIN = 70;  // короче — сниппет почти пустой
const KIND = {
  'Сироплар': ['сироп', 'сироп'], 'Спрейлар': ['спрей', 'спрей'], 'Томчилар': ['томчи', 'капли'],
  'Таблетка ва капсулалар': ['таблетка', 'таблетки'], 'Саше ва порошоклар': ['саше', 'саше']
};
const paragraphs = text => String(text).trim().split(/\n\s*\n/).map(p => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');

// «Қаерда сотиб олиш мумкин»: дорихоналар вилоятлар бўйича (маълумот — where.json).
const REGION_ORDER = ['Тошкент шаҳри', 'Тошкент вилояти', 'Андижон', 'Наманган', 'Фарғона', 'Сирдарё', 'Жиззах', 'Самарқанд', 'Бухоро', 'Навоий', 'Қашқадарё', 'Сурхондарё', 'Хоразм', 'Қорақалпоғистон'];
const mapUrl = ph => ph.lat != null ? `https://www.google.com/maps?q=${ph.lat},${ph.lon}`
  : ph.address ? `https://yandex.uz/maps/?text=${encodeURIComponent([ph.region, ph.district, ph.address].filter(Boolean).join(', '))}` : '';
const telHref = s => 'tel:' + String(s).replace(/[^\d+]/g, '');
// Ҳозирча бот рўйхати йўқ маҳсулот: баъзи дорихоналарда бор.
function noListSection(lang) {
  const t = L(lang), tel = CFG.chat_phone || (PHONES[0] && PHONES[0][0]);
  return `<section class="product-where"><h2>${t('Қаерда сотиб олиш мумкин', 'Где купить')}</h2>`
    + `<div class="where-empty"><strong>${t('Баъзи дорихоналарда мавжуд', 'Есть в некоторых аптеках')}</strong>`
    + (tel ? `<p>${t('Қайси дорихонада борлигини билиш учун қўнғироқ қилинг:', 'Чтобы узнать, в какой аптеке есть, позвоните:')} <a href="${telHref(tel)}">${esc(phoneLabel(tel))}</a></p>` : '')
    + `</div></section>`;
}

// Тугма фақат геолокацияни биладиган браузерда кўринади (where.js).
function nearBox(t) {
  return `<div class="where-near" hidden data-km="${t('км', 'км')}" data-m="${t('м', 'м')}"`
    + ` data-wait="${t('Жойлашувингиз аниқланмоқда…', 'Определяем ваше местоположение…')}"`
    + ` data-done="${t('Сизга энг яқинлари (тўғри чизиқ бўйича):', 'Ближайшие к вам (по прямой):')}"`
    + ` data-denied="${t('Жойлашувга рухсат берилмади. Рўйхатдан вилоятингизни танланг.', 'Доступ к местоположению запрещён. Выберите свой регион в списке.')}"`
    + ` data-fail="${t('Жойлашувни аниқлаб бўлмади. Рўйхатдан вилоятингизни танланг.', 'Не удалось определить местоположение. Выберите свой регион в списке.')}">`
    + `<button type="button">${t('Менга яқин дорихона', 'Ближайшая аптека')}</button>`
    + `<p class="where-near-status" role="status"></p><ul class="where-near-list"></ul></div>`;
}
function whereSection(lang, p) {
  if (!p.where || !p.where.length) return noListSection(lang);
  const t = L(lang), d = s => esc(lang === 'uz' ? dataText('uz', s || '') : s || '');
  const groups = new Map();
  for (const ph of p.where) { const r = ph.region || t('Бошқа', 'Другие'); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(ph); }
  const rank = r => { const i = REGION_ORDER.indexOf(r); return i < 0 ? 99 : i; };
  const regions = [...groups.keys()].sort((a, b) => rank(a) - rank(b));
  const item = ph => `<li${ph.lat != null ? ` data-geo="${ph.lat},${ph.lon}"` : ''}><strong>${d(ph.name)}</strong>${ph.district ? `<span class="where-district">${d(ph.district)}</span>` : ''}`
    + `${ph.address ? `<p>${d(ph.address)}${ph.landmark ? ` · <span>${t('Мўлжал', 'Ориентир')}: ${d(ph.landmark)}</span>` : ''}</p>` : ''}`
    + `<div class="where-meta">${ph.hours ? `<span>${esc(ph.hours)}</span>` : ''}${ph.phone ? `<a href="${telHref(ph.phone)}">${ICON.phone}${esc(ph.phone)}</a>` : ''}`
    + `${mapUrl(ph) ? `<a href="${esc(mapUrl(ph))}" target="_blank" rel="noopener">${t('Харитада', 'На карте')} ↗</a>` : ''}</div></li>`;
  const latest = p.where.map(ph => ph.updated || '').sort().pop();
  const asOf = latest ? latest.split('-').reverse().join('.') : '';
  return `<section class="product-where"><h2>${t('Қаерда сотиб олиш мумкин', 'Где купить')}</h2>`
    + `<p>${t(`${p.where.length} та дорихонада бор${asOf ? ` (${asOf} ҳолатига)` : ''}. Боришдан олдин қўнғироқ қилиб, борлигини аниқлаштиринг.`, `Есть в ${p.where.length} аптеках${asOf ? ` (на ${asOf})` : ''}. Перед визитом уточните наличие по телефону.`)}</p>`
    + nearBox(t)
    + regions.map((r, i) => `<details class="where-region"${i === 0 ? ' open' : ''}><summary>${d(r)} <span>${groups.get(r).length}</span></summary><ul>${groups.get(r).map(item).join('')}</ul></details>`).join('')
    + `</section>`;
}

export function productPage(lang, p, related, categories) {
  const t = L(lang);
  const url = SITE + productPath(lang, p.slug);
  const abs = rel => rel ? `${SITE}/${rel}` : '';
  const name = productName(lang, p), category = dataText(lang, p.category, 'category'), form = dataText(lang, p.form, 'form');
  const catObj = categories.find(c => c.name === p.category);
  // Описание, состав и применение: узбекский (кириллица) — основной, латиница — транслитерация,
  // русский — отдельные поля *_ru из админки (пока их нет, показываем только буклет).
  // Текст из админки важнее; если его нет — берём из оригинального буклета (leaflet-text/<slug>.json).
  const leaflet = p.info ? (lang === 'ru' ? p.info.ru : p.info.kr) || {} : {};
  const fromLeaflet = key => { const v = leaflet[key]; if (!v) return ''; const s = Array.isArray(v) ? v.join('; ') : v; return lang === 'uz' ? dataText('uz', s) : s; };
  const LEAFLET_KEY = { description: 'description', composition: 'composition', usage: 'dosage', indications: 'indications' };
  const text = key => (lang === 'ru' ? (p[key + '_ru'] || '') : dataText(lang, p[key] || '')) || fromLeaflet(LEAFLET_KEY[key]);
  const description = text('description');
  // Для поиска: имя во второй письменности (Гемовит ↔ Gemovit), вид продукта и что есть на странице.
  const altName = productName(lang === 'uz' ? 'kr' : 'uz', p);
  // Вид продукта: капсулы определяем по буклету, а если вид уже есть в названии — не повторяем.
  const packForm = (p.info && ((p.info.ru && p.info.ru.release_form) || (p.info.kr && p.info.kr.release_form))) || '';
  const kindPair = /капсул/i.test(packForm) ? ['капсула', 'капсулы'] : KIND[p.category];
  const kindWord = kindPair ? kindPair[lang === 'ru' ? 1 : 0] : '';
  const kind = kindWord && !p.name.toLowerCase().includes(kindWord) ? dataText(lang, kindWord) : '';
  // Google обрезает заголовки длиннее ~70 знаков — для длинных названий берём короткий хвост.
  const head = `${name}${altName !== name ? ` (${altName})` : ''}${kind ? ' ' + kind : ''}`;
  const titleOf = tail => `${head} — ${tail} | Akson Megavit`;
  const fullTitle = titleOf(t('таркиби, қўлланилиши, дозаси', 'состав, применение, дозировка'));
  const title = fullTitle.length <= TITLE_MAX ? fullTitle : titleOf(t('таркиби ва дозаси', 'состав и дозировка'));
  const clip = s => s.replace(/\s+/g, ' ').trim().replace(/^(.{0,150})(\s.*)?$/, (m, a, b) => b ? a + '…' : a);
  const tagline = fromLeaflet('tagline'), indications = fromLeaflet('indications');
  const generic = t(`${name}${form ? ' (' + form + ')' : ''} — ${p.category.toLowerCase()} тоифасидаги биологик фаол қўшимча. Маҳсулот сурати ва асл қўлланиш буклети.`,
    `${name}${form ? ' (' + form + ')' : ''} — биологически активная добавка, категория «${category}». Фото продукта и оригинальная инструкция.`);
  // Слишком короткое описание из админки дополняем общим текстом, чтобы сниппет в поиске не был пустым.
  const own = tagline
    ? clip(`${name} — ${tagline.replace(/^(\p{Lu})(?!\p{Lu})/u, c => c.toLowerCase())}. ${indications}`)
    : description ? clip(description) : '';
  const metaDescription = own.length >= DESC_MIN ? own
    : own ? clip(`${own.replace(/[.\s]+$/, '')}. ${generic}`)
    : generic;

  // Не Product: Google требует для него цену, отзывы или рейтинг, а цен на сайте нет.
  const ld = [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, url, description: metaDescription,
    primaryImageOfPage: abs(p.image),
    about: {
      '@type': 'Thing', name, description: metaDescription,
      ...(altName !== name ? { alternateName: altName } : {}),
      image: [p.image, ...p.leaflets].filter(Boolean).map(abs)
    },
    publisher: { '@type': 'Organization', name: 'Akson Megavit', url: SITE + '/' }
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('Бош саҳифа', 'Главная'), item: SITE + href(lang, '/') },
      { '@type': 'ListItem', position: 2, name: t('Каталог', 'Каталог'), item: SITE + href(lang, '/catalog') },
      { '@type': 'ListItem', position: 3, name: category, item: SITE + catalogUrl(lang, catObj) },
      { '@type': 'ListItem', position: 4, name, item: url }
    ]
  }];

  const facts = [[t('Бренд', 'Бренд'), p.brand], [t('Шакли ва ҳажми', 'Форма и объём'), form], [t('Тоифа', 'Категория'), category]].filter(f => f[1]);
  const texts = [[t('Таркиби', 'Состав'), text('composition')], [t('Қўлланилиши', 'Показания'), text('indications')], [t('Қўллаш усули ва дозалари', 'Способ применения и дозы'), text('usage')]].filter(x => x[1]);
  const ruPending = lang === 'ru' && !description && (p.description || p.composition || p.usage);
  const photo = p.image
    ? `<img src="/${esc(p.image)}"${p.srcset ? ` srcset="${esc(p.srcset.replace(/(^|, )assets\//g, '$1/assets/'))}" sizes="(max-width:900px) 90vw, 560px"` : ''} alt="${esc(name)}" width="800" height="800" fetchpriority="high">`
    : `<span class="placeholder">${t('Сурат тайёрланмоқда', 'Фото готовится')}</span>`;

  const main = `<div class="container">
${crumbs(lang, [[href(lang, '/'), t('Бош саҳифа', 'Главная')], [href(lang, '/catalog.html'), t('Каталог', 'Каталог')], [esc(catalogUrl(lang, catObj)), category], ['', name]])}
<article class="product" data-tone="${p.tone || 1}">
<div class="product-photo">${photo}</div>
<div class="product-info">
<span class="eyebrow">${esc(category)}</span>
<h1>${esc(name)}</h1>
${description ? `<div class="product-lead">${paragraphs(description)}</div>` : `<p class="product-lead">${ruPending
    ? 'Описание продукта на русском языке готовится. Состав и способ применения указаны в оригинальной инструкции ниже.'
    : t('Биологик фаол қўшимча. Таркиби ва қўлланиш тартиби қуйидаги асл буклетда келтирилган.', 'Биологически активная добавка. Состав и способ применения указаны в оригинальной инструкции ниже.')}</p>`}
${facts.length ? `<dl class="product-facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
${p.info ? `<a class="btn btn-primary deck-link" href="${presentationPath(lang, p.slug)}">${ICON.doc}${t('Шифокорлар учун презентация', 'Презентация для врачей')}</a>` : ''}
<div class="product-contact"><span>${t('Буюртма ва маълумот учун қўнғироқ қилинг', 'Звоните для заказа и консультации')}</span><div class="cta-phones">${PHONES.filter(ph => !ph[2].label).map(([tel, l], i) => `<a class="btn ${i ? 'btn-outline' : 'btn-primary'}" href="tel:${tel}">${i ? '' : ICON.phone}${l}</a>`).join('')}</div></div>
<div class="notice" style="margin-top:16px">${ICON.info}<p>${t('Биологик фаол қўшимча дори воситаси ҳисобланмайди. Қўллашдан олдин йўриқнома билан танишинг ва мутахассис билан маслаҳатлашинг.', 'БАД не является лекарственным средством. Перед применением ознакомьтесь с инструкцией и проконсультируйтесь со специалистом.')}</p></div>
</div>
</article>
${whereSection(lang, p)}
${texts.map(([k, v]) => `<section class="product-text"><h2>${k}</h2>${paragraphs(v)}</section>`).join('')}
<section class="product-leaflets"><h2>${t('Буклет ва қўлланиш маълумотлари', 'Инструкция и информация о применении')}</h2>${p.leaflets.length
    ? `<p>${t('Асл йўриқнома / маълумот варақаси. Катталаштириш учун суратни очинг.', 'Оригинальная инструкция / информационный лист. Откройте изображение, чтобы увеличить.')}</p><div class="leaflet-pages">${p.leaflets.map((f, i) => `<a href="/${esc(f)}" target="_blank" rel="noopener"><img loading="lazy" src="/${esc(f)}" alt="${esc(name)} — ${t('маълумот варақаси', 'информационный лист')} ${i + 1}"><span>${t(`${i + 1}-варақни катта ҳажмда очиш`, `Открыть лист ${i + 1} в полном размере`)} ↗</span></a>`).join('')}</div>`
    : `<p>${t('Тасдиқланган йўриқнома келиб тушгач, шу ерга жойлаштирилади.', 'Утверждённая инструкция будет размещена здесь.')}</p>`}</section>
${related.length ? `<section class="product-related"><div class="section-head"><h2>${t(`${p.category}: бошқа маҳсулотлар`, `${category}: другие продукты`)}</h2><a class="link-arrow" href="${esc(catalogUrl(lang, catObj))}">${t('Барчаси', 'Все')} ${ICON.arrow}</a></div><div class="product-grid">${related.map(r => productCard(lang, r)).join('')}</div></section>` : ''}
</div>`;

  const alternates = Object.fromEntries(LANG_ORDER.map(l => [l, productPath(l, p.slug)]));
  return page({ lang, title, description: metaDescription, alternates, active: 'catalog', main, categories, ld, ogType: 'product', ogImage: abs(p.share || p.image), scripts: p.where && p.where.length ? ['/where.js'] : [] });
}
