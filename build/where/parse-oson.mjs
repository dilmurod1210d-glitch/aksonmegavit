// where-src/*.txt (OsonApteka Telegram бот жавоблари) → where.json.
// Ишлатиш: node build/where/parse-oson.mjs
// Ҳар бир «Dori nomi:» сатридан кейинги дорихоналар шу маҳсулотга тегишли.
// Вилоят манзилдаги туман/шаҳар номидан, топилмаса — координатага энг яқин вилоят марказидан аниқланади.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'where-src');

const key = s => String(s).toLowerCase().replace(/[‘’ʻʼ`'"]/g, '').replace(/x/g, 'h').replace(/[^a-zа-яёўқғҳò0-9]/g, '');

const DISTRICTS = {
  'Тошкент шаҳри': 'toshkent bektemir chilonzor mirobod mirzoulugbek olmazor sergeli shayxontohur sergili uchtepa yakkasaroy yashnobod yunusobod yangihayot',
  'Тошкент вилояти': 'angren olmaliq bekobod chirchiq ohangaron yangiyol янгийўл nurafshon bostonliq boka ortachirchiq qibray quyichirchiq oqqorgon parkent piskent yuqorichirchiq zangiota chinoz keles gazalkent',
  'Андижон': 'andijon asaka baliqchi boz buloqboshi izboskan jalaquduq xojaobod qorgontepa marhamat oltinkol paxtaobod shahrixon ulugnor xonobod',
  'Наманган': 'namangan chortoq chust kosonsoy mingbuloq norin pop toraqorgon uchqorgon uychi uychu yangiqorgon davlatobod haqqulobod',
  'Фарғона': 'fargona beshariq bagdod buvayda dangara furqat qoshtepa qòshtepa quva quvasoy margilon qoqon rishton sox toshloq uchkoprik ozbekiston yozyovon oltiariq yaypan',
  'Сирдарё': 'guliston sirdaryo boyovut mirzaobod oqoltin sardoba sayxunobod xovos shirin yangiyer',
  'Жиззах': 'jizzax arnasoy baxmal bahmal dostlik forish gallaorol sharofrashidov mirzachol paxtakor yangiobod zafarobod zarbdor zomin',
  'Самарқанд': 'samarqand bulungur ishtixon jomboy kattaqorgon qoshrabot narpay nurobod oqdaryo paxtachi payariq pastdargom tayloq urgut toyloq oqtosh juma chelak ziyovuddin',
  'Бухоро': 'buxoro olot gijduvon jondor kogon qorakol qorovulbozor peshku romitan shofirkon vobkent',
  'Навоий': 'navoiy karmana konimex qiziltepa xatirchi navbahor nurota tomdi uchquduq zarafshon',
  'Қашқадарё': 'qarshi chiroqchi dehqonobod guzor kasbi kitob koson mirishkor muborak nishon qamashi shahrisabz yakkabog kokdala',
  'Сурхондарё': 'termiz angor boysun denov jarqorgon qiziriq qumqorgon muzrabot oltinsoy sariosiyo sherobod shorchi uzun bandixon',
  'Хоразм': 'urganch bogot gurlan xonqa hazorasp xiva qoshkopir shovot yangiariq yangibozor tuproqqala pitnak',
  'Қорақалпоғистон': 'nukus amudaryo beruniy chimboy ellikqala kegeyli moynoq qonlikol qoraozak qongirot shumanay taxtakopir tortkol xojayli boston taxiatosh'
};
const DISTRICT_REGION = new Map(Object.entries(DISTRICTS).flatMap(([r, list]) => list.split(' ').map(d => [key(d), r])));
const CENTERS = {
  'Тошкент шаҳри': [41.31, 69.28], 'Андижон': [40.78, 72.34], 'Наманган': [41.0, 71.67], 'Фарғона': [40.39, 71.78],
  'Сирдарё': [40.5, 68.8], 'Жиззах': [40.12, 67.84], 'Самарқанд': [39.65, 66.96], 'Бухоро': [39.77, 64.42], 'Навоий': [40.1, 65.37],
  'Қашқадарё': [38.86, 65.8], 'Сурхондарё': [37.6, 67.6], 'Хоразм': [41.4, 60.6], 'Қорақалпоғистон': [42.46, 59.6]
};
const PLACE_WORDS = /\s+(tumani|tuman|t-n|shahri|shahar|shaxar|shaxri|shaharchasi|sh\.|шаҳри)(\s+.*)?$/i;

function regionOf(district, lat, lon) {
  const r = DISTRICT_REGION.get(key(district));
  if (r) return { region: r, guessed: false };
  if (lat == null) return { region: '', guessed: true };
  const [best] = Object.entries(CENTERS).sort(([, a], [, b]) => Math.hypot(a[0] - lat, a[1] - lon) - Math.hypot(b[0] - lat, b[1] - lon));
  return { region: best[0], guessed: true };
}

// Бот лотинча ёзадиган, сайтда эса кириллча номланган маҳсулотлар.
const ALIASES = { pkforte: 'ПК-Форте', sinulor: 'Синулор спрей', naturalergin: 'Натуралергин', loragen: 'Лораген', dermisoft: 'Дермисофт', bonedeh: 'Бондекс', aksalor: 'Аксалор спрей', absolut: 'Абсолют спрей', bronhopol: 'Бронхопол', gerasforte: 'Герас Форте', kidolak: 'Кидолак', beybiflor: 'Бейбифлор' };

// Сайтдаги маҳсулот: номидан «сироп/спрей» сўзлари олиб ташланган калит бот номининг бошига мос келиши керак.
function productMatcher(products) {
  const keys = products.map(p => ({ name: p.name, k: key(p.name.replace(/\s+(сироп|спрей)$/i, '')) })).sort((a, b) => b.k.length - a.k.length);
  return raw => {
    const bot = key(raw.split('(')[0]);
    const alias = Object.keys(ALIASES).find(a => bot.startsWith(a));
    return alias ? ALIASES[alias] : (keys.find(({ k }) => bot.startsWith(k)) || {}).name;
  };
}

function parse(text) {
  const out = [];
  let product = '', cur = null;
  const flush = () => { if (cur && cur.name) out.push(cur); cur = null; };
  const lines = text.replace(/Dori nomi:/g, '\nDori nomi:').split(/\r?\n/).map(l => l.trim());
  for (const line of lines) {
    let m;
    if ((m = line.match(/^Dori nomi:\s*(.+)/))) { flush(); product = m[1]; }
    else if ((m = line.match(/^(?:\d+\.\s*)?Dorixona:\s*(.+)/))) { flush(); cur = { product, name: m[1].replace(/\s+/g, ' ') }; }
    else if (!cur) continue;
    else if ((m = line.match(/^Manzil:\s*(.+)/))) cur.address = m[1];
    else if ((m = line.match(/^Mo'ljal:\s*(.+)/))) cur.landmark = m[1];
    else if ((m = line.match(/^Ish vaqti:\s*(.+)/))) cur.hours = m[1].replace(/\s*-\s*/, '–');
    else if ((m = line.match(/^📞\s*(\+?\d[\d\s]+)/))) cur.phone = m[1].replace(/\s/g, '');
    else if ((m = line.match(/maps\?q=(-?[\d.]+),(-?[\d.]+)/))) { cur.lat = +m[1]; cur.lon = +m[2]; }
    else if ((m = line.match(/^Yangilangan:\s*(\d\d)-(\d\d)-(\d{4})/))) cur.updated = `${m[3]}-${m[2]}-${m[1]}`;
  }
  flush();
  return out;
}

async function main() {
  const products = JSON.parse(await fs.readFile(path.join(ROOT, 'products.json'), 'utf8'));
  const match = productMatcher(products);
  const files = (await fs.readdir(SRC)).filter(f => f.endsWith('.txt'));
  const rows = (await Promise.all(files.map(f => fs.readFile(path.join(SRC, f), 'utf8')))).flatMap(parse);

  const byPlace = new Map();
  const unknown = new Set(), guessed = new Set();
  for (const r of rows) {
    const site = match(r.product);
    if (!site) { unknown.add(r.product); continue; }
    const id = key(r.name) + '|' + key(r.address || '');
    const prev = byPlace.get(id);
    if (prev) {
      if (!prev.products.includes(site)) prev.products.push(site);
      if ((r.updated || '') > (prev.updated || '')) prev.updated = r.updated;
      for (const f of ['landmark', 'hours', 'phone', 'lat', 'lon']) prev[f] ??= r[f];
      continue;
    }
    const [first, ...rest] = (r.address || '').split(',').map(s => s.trim());
    const district = (first || '').replace(PLACE_WORDS, '').trim();
    // «Toshkent tumani» — вилоят тумани, «Toshkent shahri» эса пойтахт.
    const { region, guessed: g } = /^toshkent\s+t(uman|-n)/i.test(first || '') ? { region: 'Тошкент вилояти', guessed: false } : regionOf(district, r.lat, r.lon);
    if (g) guessed.add(`${r.name} — ${r.address} → ${region || '?'}`);
    byPlace.set(id, {
      region, district: first || '', name: r.name, address: rest.join(', ') || r.address || '',
      landmark: r.landmark, hours: r.hours, phone: r.phone, lat: r.lat, lon: r.lon, updated: r.updated, products: [site]
    });
  }
  const list = [...byPlace.values()].map(o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '')));
  await fs.writeFile(path.join(ROOT, 'where.json'), JSON.stringify(list, null, 2) + '\n');
  console.log(`where.json: ${list.length} та дорихона, ${rows.length} та ёзув`);
  for (const u of unknown) console.warn('Сайтда топилмаган маҳсулот:', u);
  for (const g of guessed) console.warn('Вилоят координата бўйича аниқланди:', g);
}

main().catch(err => { console.error(err); process.exit(1); });
