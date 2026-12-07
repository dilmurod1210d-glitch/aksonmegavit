// Сборка сайта для GitHub Pages: копирует статические файлы в _site/, собирает
// страницы (build/pages.mjs) и страницы товаров, карту сайта и уменьшенные картинки.
// Запускается в GitHub Actions после каждого коммита (в том числе из админки).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { productPage } from './product-page.mjs';
import { presentationPage, presentationPath } from './presentation.mjs';
import { home, catalog, about, plannedPage, contacts, partners, notFound } from './pages.mjs';
import { SITE, useSettings } from './layout.mjs';
import { LANGS, LANG_ORDER, href, productPath } from './i18n.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');
const SKIP = new Set(['site.json', 'leaflet-text', '.git', '.github', '.gitignore', 'node_modules', '_site', 'build', 'package.json', 'package-lock.json', 'README.md', 'netlify', '.netlify', 'where-src', 'where.json']);
const THUMBS = [400, 800];

// Та же транслитерация, что и в админке (admin/index.html → slug()).
const TR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h' };
export const slugify = s => String(s || '').toLowerCase().split('').map(c => TR[c] != null ? TR[c] : c).join('')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'mahsulot';

async function copyStatic() {
  await fs.rm(OUT, { recursive: true, force: true });
  await fs.mkdir(OUT, { recursive: true });
  for (const name of await fs.readdir(ROOT)) {
    if (SKIP.has(name)) continue;
    await fs.cp(path.join(ROOT, name), path.join(OUT, name), { recursive: true });
  }
}

const readJson = async file => JSON.parse(await fs.readFile(path.join(ROOT, file), 'utf8'));

// Уменьшенные копии фото товара для каталога: x-400.webp, x-800.webp.
async function makeThumbs(image) {
  const src = path.join(ROOT, image);
  try { await fs.access(src); } catch { console.warn('Нет файла:', image); return null; }
  const { width } = await sharp(src).metadata();
  const base = image.replace(/\.[a-z0-9]+$/i, '');
  const sizes = [];
  for (const w of THUMBS) {
    if (w >= width) break;
    const rel = `${base}-${w}.webp`;
    await sharp(src).resize({ width: w }).webp({ quality: 80, effort: 5 }).toFile(path.join(OUT, rel));
    sizes.push({ w, rel });
  }
  sizes.push({ w: width, rel: image });
  return { thumb: sizes[0].rel, srcset: sizes.map(s => `${s.rel} ${s.w}w`).join(', '), share: await makeShareImage(src, base), color: await packColor(src) };
}

// Главный цвет упаковки — фон витрины на главной меняется под каждый товар.
// Пиксели раскладываются по оттенкам (12 секторов, вес — насыщенность); берётся самый
// заметный оттенок. Белый, чёрный, серый и прозрачный фон не учитываются.
async function packColor(src) {
  try {
    const { data, info } = await sharp(src).resize(24, 24, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const bins = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
    for (let i = 0; i < data.length; i += info.channels) {
      const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
      if (a < 128) continue;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 510, c = (max - min) / 255;
      if (c < 0.18 || l > 0.93 || l < 0.1) continue;
      let h = max === r ? ((g - b) / (max - min)) % 6 : max === g ? (b - r) / (max - min) + 2 : (r - g) / (max - min) + 4;
      const bin = bins[Math.floor(((h * 60 + 360) % 360) / 30)], w = c * c;
      bin.w += w; bin.r += r * w; bin.g += g * w; bin.b += b * w;
    }
    const top = bins.reduce((a, b) => (b.w > a.w ? b : a));
    if (top.w < 2) return null;
    return '#' + [top.r, top.g, top.b].map(v => Math.round(v / top.w).toString(16).padStart(2, '0')).join('');
  } catch { return null; }
}

// Превью ссылки в Telegram/WhatsApp/Facebook: JPG 1200×630 (WebP показывают не все), упаковка по центру на белом.
const SHARE = { w: 1200, h: 630, pad: 40 };
async function makeShareImage(src, base) {
  const rel = `${base}-share.jpg`;
  const pack = await sharp(src).resize({ width: SHARE.w - SHARE.pad * 2, height: SHARE.h - SHARE.pad * 2, fit: 'inside' })
    .flatten({ background: '#ffffff' }).toBuffer();
  await sharp({ create: { width: SHARE.w, height: SHARE.h, channels: 3, background: '#ffffff' } })
    .composite([{ input: pack, gravity: 'center' }]).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, rel));
  return rel;
}

// Каждый адрес на трёх языках, с перекрёстными ссылками hreflang.
function sitemap(products) {
  const groups = [...['/', '/catalog', '/about', '/planned', '/contacts', '/partners'].map(p => Object.fromEntries(LANG_ORDER.map(l => [l, href(l, p)]))),
    ...products.map(p => Object.fromEntries(LANG_ORDER.map(l => [l, productPath(l, p.slug)])))];
  const alt = g => LANG_ORDER.map(l => `<xhtml:link rel="alternate" hreflang="${LANGS[l].hreflang}" href="${SITE}${g[l]}"/>`).join('');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + groups.flatMap(g => LANG_ORDER.map(l => `<url><loc>${SITE}${g[l]}</loc>${alt(g)}</url>`)).join('\n') + '\n</urlset>\n';
}

// Дорихоналар рўйхати (where.json — Excel шаблондан build/where/import.py орқали).
// Ҳар бир дорихонада products: маҳсулот номлари ёки "барчаси". Номи топилмаса — огоҳлантириш.
const normName = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-яўқғҳ0-9]/g, '');
async function attachPharmacies(products) {
  let list = [];
  try { list = await readJson('where.json'); } catch { return; }
  const byName = new Map(products.map(p => [normName(p.name), p]));
  for (const p of products) p.where = [];
  for (const ph of list) {
    const names = Array.isArray(ph.products) ? ph.products : [ph.products];
    if (names.some(n => /^(барчаси|hammasi|все)$/i.test(String(n).trim()))) { for (const p of products) p.where.push(ph); continue; }
    for (const n of names) {
      const p = byName.get(normName(n));
      if (p) p.where.push(ph); else console.warn(`where.json: «${ph.name}» — номаълум маҳсулот «${n}»`);
    }
  }
}

async function main() {
  await copyStatic();
  useSettings(await readJson('site.json'));
  const products = await readJson('products.json');

  const used = new Set();
  for (const p of products) {
    let slug = slugify(p.slug || p.name), n = 2;
    while (used.has(slug)) slug = `${slugify(p.slug || p.name)}-${n++}`;
    used.add(slug);
    p.slug = slug;
    p.url = `mahsulot/${slug}/`;
    if (!Array.isArray(p.leaflets)) p.leaflets = [];
    if (p.image) Object.assign(p, await makeThumbs(p.image));
    // Текст оригинального буклета для презентации врачам (если уже перенесён)
    try { p.info = JSON.parse(await fs.readFile(path.join(ROOT, 'leaflet-text', slug + '.json'), 'utf8')); } catch { p.info = null; }
  }

  // Категория: name — как в products.json, key — латинский ключ для адреса ?category=
  // tone — цвет категории в дизайне (1…5 по порядку, см. site.css)
  const categories = [...new Set(products.map(p => p.category))].map((name, i) => ({ name, key: slugify(name), tone: i % 5 + 1 }));
  for (const p of products) p.tone = categories.find(c => c.name === p.category).tone;
  const byCat = Object.fromEntries(categories.map(c => [c.name, products.filter(p => p.category === c.name)]));
  await attachPharmacies(products);
  let planned = [];
  try { planned = await readJson('planned.json'); } catch { console.warn('Нет planned.json'); }
  const data = { products, categories, byCat, planned };

  const write = async (rel, html) => { const f = path.join(OUT, rel); await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, html); };
  for (const lang of LANG_ORDER) {
    for (const p of products) {
      const related = byCat[p.category].filter(x => x !== p).slice(0, 4);
      await write(productPath(lang, p.slug) + 'index.html', productPage(lang, p, related, categories));
      const deck = p.info && presentationPage(lang, p);
      if (deck) await write(presentationPath(lang, p.slug) + 'index.html', deck);
    }
    const pages = { '/index.html': home, '/catalog.html': catalog, '/about.html': about, '/planned.html': plannedPage, '/contacts.html': contacts, '/partners.html': partners };
    for (const [file, render] of Object.entries(pages)) await write(LANGS[lang].prefix + file, render(lang, data));
  }
  await write('404.html', notFound('kr', data));

  // Готовые ссылки и превью — для внешних потребителей (сам сайт этот файл не читает).
  await fs.writeFile(path.join(OUT, 'products.json'), JSON.stringify(products, null, 2) + '\n');

  await fs.writeFile(path.join(OUT, 'sitemap.xml'), sitemap(products));
  // Админка сверяет этот файл, чтобы понять, что её коммит уже на сайте.
  await fs.writeFile(path.join(OUT, 'version.json'), JSON.stringify({ commit: process.env.GITHUB_SHA || 'local', built: new Date().toISOString() }) + '\n');

  await bustCache();

  console.log(`Готово: ${products.length} товаров × ${LANG_ORDER.length} языка → ${path.relative(ROOT, OUT)}/`);
}

// Ссылки на стили и скрипты получают ?v=<хэш содержимого>: после публикации браузер
// сразу берёт новый файл, а не старый из кэша (GitHub Pages кэширует на 10 минут).
async function bustCache() {
  const { createHash } = await import('node:crypto');
  const assets = (await fs.readdir(ROOT)).filter(n => /.(css|js)$/.test(n));
  const ver = {};
  for (const n of assets) ver[n] = createHash('sha1').update(await fs.readFile(path.join(ROOT, n))).digest('hex').slice(0, 8);
  const re = new RegExp(`((?:href|src)="/)(${assets.map(n => n.replace('.', '\.')).join('|')})"`, 'g');
  const walk = async dir => {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) await walk(p);
      else if (e.name.endsWith('.html')) {
        const html = await fs.readFile(p, 'utf8');
        // Слайды презентаций масштабируют картинки через max-width/max-height — размеры им не нужны.
        const isDeck = /[\\/](taqdimot|presentation)[\\/]/.test(p);
        const out = (isDeck ? html : await addImageSizes(html)).replace(re, (m, pre, n) => `${pre}${n}?v=${ver[n]}"`);
        if (out !== html) await fs.writeFile(p, out);
      }
    }
  };
  await walk(OUT);
}

// <img> без width/height: браузер не знает пропорций заранее, и текст «прыгает» при загрузке.
// Берём настоящие размеры файла; CSS по-прежнему задаёт отображаемый размер.
const imageSizeCache = new Map();
async function imageSize(src) {
  if (!imageSizeCache.has(src)) {
    const file = path.join(OUT, decodeURI(src.split('?')[0]));
    imageSizeCache.set(src, sharp(file).metadata().then(m => m.width && m.height ? [m.width, m.height] : null).catch(() => null));
  }
  return imageSizeCache.get(src);
}
async function addImageSizes(html) {
  const tags = [...new Set(html.match(/<img\b[^>]*>/g) || [])].filter(tag => !/\b(width|height)=/.test(tag) && /\bsrc="\/[^"]+"/.test(tag));
  let out = html;
  for (const tag of tags) {
    const size = await imageSize(tag.match(/\bsrc="(\/[^"]+)"/)[1]);
    if (size) out = out.split(tag).join(tag.replace(/^<img\b/, `<img width="${size[0]}" height="${size[1]}"`));
  }
  return out;
}

main().catch(e => { console.error(e); process.exit(1); });
