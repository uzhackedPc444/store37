// App language, stored per device. Uzbek Latin is the source text; Cyrillic is transliterated,
// Russian and English come from the dictionary and fall back to the Uzbek source.
import { useSyncExternalStore } from 'react';
import { UI_DICT, UI_PATTERNS } from './i18n-dict';

export type Language = 'uz' | 'uz-cyrl' | 'ru' | 'en';
export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'uz', label: 'O‘zbekcha (lotin)' },
  { value: 'uz-cyrl', label: 'Ўзбекча (кирилл)' },
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
];
export const DEFAULT_LANGUAGE: Language = 'uz';
export const LANGUAGE_KEY = 'sc-lang';

const DICT: Record<string, [ru: string, en: string]> = {
  'Boshqaruv paneli': ['Панель управления', 'Dashboard'],
  'Boshqaruv': ['Панель', 'Dashboard'],
  'Savdo': ['Продажа', 'Sell'],
  'Sotuvlar': ['Продажи', 'Sales'],
  'Qarz Daftari': ['Долговая книга', 'Debt book'],
  'Mahsulotlar': ['Товары', 'Products'],
  'Mahsulot': ['Товары', 'Products'],
  'Ombor': ['Склад', 'Warehouse'],
  'Skaner': ['Сканер', 'Scanner'],
  'Ta’minotchilar': ['Поставщики', 'Suppliers'],
  'Moliya': ['Финансы', 'Finance'],
  'Hisobotlar': ['Отчёты', 'Reports'],
  'Bildirishnomalar': ['Уведомления', 'Notifications'],
  'Audit jurnali': ['Журнал аудита', 'Audit log'],
  'Sozlamalar': ['Настройки', 'Settings'],
  'ASOSIY': ['ОСНОВНОЕ', 'MAIN'],
  'BOSHQARUV': ['УПРАВЛЕНИЕ', 'MANAGEMENT'],
  'Tezkor sotuv': ['Быстрая продажа', 'Quick sale'],
  'Mahsulotni skanerlang, to‘lovni qabul qiling va savdoni yakunlang.': ['Отсканируйте товар, примите оплату и завершите продажу.', 'Scan a product, take payment and complete the sale.'],
  'Kam qolgan va tugagan mahsulotlar bo‘yicha avtomatik ogohlantirishlar.': ['Автоматические оповещения о заканчивающихся товарах.', 'Automatic alerts for low and out-of-stock products.'],
  'Tizimda bajarilgan barcha muhim amallarning o‘zgarmas tarixi.': ['Неизменяемая история всех важных действий.', 'Immutable history of every important action.'],
  'Hisobotlar va tahlil': ['Отчёты и аналитика', 'Reports and analytics'],
  'Kunlik yakuniy hisobotlar, foyda dinamikasi va saqlangan tarixiy nusxalar.': ['Ежедневные отчёты, динамика прибыли и архив.', 'Daily reports, profit trends and saved history.'],
  'Ta’minotchilar va xaridlar': ['Поставщики и закупки', 'Suppliers and purchases'],
  'Ta’minotchilar bazasi, kirim xaridlari va qarzdorlik nazorati.': ['База поставщиков, закупки и контроль долгов.', 'Supplier list, incoming purchases and payables.'],
  'Moliya va kassa': ['Финансы и касса', 'Finance and cash'],
  'Naqd va karta qoldiqlari, xarajatlar va barcha pul harakatlari.': ['Остатки наличных и карты, расходы и движение денег.', 'Cash and card balances, expenses and all money movements.'],
  'Do‘koningizning bugungi holati — bir qarashda.': ['Состояние магазина сегодня — с одного взгляда.', 'Your store today — at a glance.'],
  'Sotuvlar tarixi': ['История продаж', 'Sales history'],
  'Yakunlangan cheklar, to‘lov tafsilotlari va qaytarish operatsiyalari.': ['Чеки, детали оплат и возвраты.', 'Completed receipts, payment details and refunds.'],
  'Nasiya savdolar va mijozlar hisobi.': ['Продажи в долг и счета клиентов.', 'Credit sales and customer accounts.'],
  'Shtrix kod yoki QR orqali mahsulotni aniqlash.': ['Поиск товара по штрихкоду или QR.', 'Find a product by barcode or QR.'],
  'Sozlamalar va profil': ['Настройки и профиль', 'Settings and profile'],
  'Do‘kon ma’lumotlari, kategoriyalar, egasi profili va xavfsizlik.': ['Данные магазина, категории, профиль и безопасность.', 'Store details, categories, owner profile and security.'],
  'Ko‘rinish': ['Внешний вид', 'Appearance'],
  'Shu qurilmada saqlanadi': ['Сохраняется на этом устройстве', 'Saved on this device'],
  'Til': ['Язык', 'Language'],
  'Mavzu': ['Тема', 'Theme'],
  'Qorong‘i': ['Тёмная', 'Dark'],
  'Yorug‘ (oq)': ['Светлая', 'Light'],
  'Shrift o‘lchami': ['Размер шрифта', 'Font size'],
  'standart': ['стандарт', 'default'],
  'Maxsus': ['Свой', 'Custom'],
  'Standartga qaytarish': ['Сбросить', 'Reset to default'],
  'Shrift o‘lchami yoqdimi?': ['Вам нравится этот размер шрифта?', 'Do you like this font size?'],
  'Ha': ['Да', 'Yes'],
  'Yo‘q': ['Нет', 'No'],
  'Hozircha ma’lumot yo‘q': ['Пока нет данных', 'No data yet'],
  'Saqlash': ['Сохранить', 'Save'],
  'Chiqish': ['Выйти', 'Sign out'],
};

const MULTI: [string, string][] = [
  ['O‘', 'Ў'], ['o‘', 'ў'], ['O’', 'Ў'], ['o’', 'ў'], ["O'", 'Ў'], ["o'", 'ў'],
  ['G‘', 'Ғ'], ['g‘', 'ғ'], ['G’', 'Ғ'], ['g’', 'ғ'], ["G'", 'Ғ'], ["g'", 'ғ'],
  ['SH', 'Ш'], ['Sh', 'Ш'], ['sh', 'ш'], ['CH', 'Ч'], ['Ch', 'Ч'], ['ch', 'ч'],
  ['YO', 'Ё'], ['Yo', 'Ё'], ['yo', 'ё'], ['YU', 'Ю'], ['Yu', 'Ю'], ['yu', 'ю'],
  ['YA', 'Я'], ['Ya', 'Я'], ['ya', 'я'], ['YE', 'Е'], ['Ye', 'Е'], ['ye', 'е'],
];
const SINGLE: Record<string, string> = { a:'а',b:'б',d:'д',e:'е',f:'ф',g:'г',h:'ҳ',i:'и',j:'ж',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',q:'қ',r:'р',s:'с',t:'т',u:'у',v:'в',x:'х',y:'й',z:'з',c:'ц','’':'ъ','‘':'ъ' };

/** Uzbek Latin → Cyrillic; a leading "e" becomes "э". */
export function toCyrillic(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; ) {
    const pair = MULTI.find(([l]) => text.startsWith(l, i));
    if (pair) { out += pair[1]; i += pair[0].length; continue; }
    const ch = text[i] ?? '';
    const lower = ch.toLowerCase();
    const wordStart = i === 0 || !/\p{L}/u.test(text[i - 1] ?? '');
    let mapped = lower === 'e' && wordStart ? 'э' : SINGLE[lower];
    if (mapped === undefined) mapped = ch;
    out += ch !== lower ? mapped.toUpperCase() : mapped;
    i += 1;
  }
  return out;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PATTERNS = Object.entries(UI_PATTERNS).map(([src, out]) => ({
  src, out, re: new RegExp('^' + src.split(/\{\d\}/).map(esc).join('(.+?)') + '$', 's'),
}));
const fill = (tpl: string, vals: string[]) => tpl.replace(/\{(\d)\}/g, (_, i: string) => vals[Number(i)] ?? '');

/** Translates known UI source text; returns null for text the app does not own (names, codes, numbers). */
export function translateKnown(text: string, lang: Language): string | null {
  const entry = DICT[text] ?? UI_DICT[text];
  if (entry) return lang === 'uz' ? text : lang === 'uz-cyrl' ? toCyrillic(text) : lang === 'ru' ? entry[0] : entry[1];
  for (const p of PATTERNS) {
    const m = p.re.exec(text);
    if (!m) continue;
    const vals = m.slice(1);
    if (lang === 'uz') return text;
    if (lang === 'uz-cyrl') return fill(toCyrillic(p.src.replace(/\{(\d)\}/g, '\u0000$1\u0000')).replace(/\u0000(\d)\u0000/g, '{$1}'), vals);
    return fill(lang === 'ru' ? p.out[0] : p.out[1], vals);
  }
  return null;
}

export function translate(text: string, lang: Language): string {
  if (lang === 'uz') return text;
  const known = translateKnown(text, lang);
  if (known !== null) return known;
  return lang === 'uz-cyrl' ? toCyrillic(text) : text;
}

// Whole-page translation: every text node and label attribute the app renders is matched against the
// dictionary, so components keep writing Uzbek Latin source text. Unknown text (user data) is left as is.
const ATTRS = ['placeholder', 'aria-label', 'title'] as const;
const textSource = new WeakMap<Text, { src: string; out: string }>();
const attrSource = new WeakMap<Element, Map<string, { src: string; out: string }>>();
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE']);

function translateString(current: string, rec: { src: string; out: string } | undefined, lang: Language): { src: string; out: string } | null {
  const src = rec && current === rec.out ? rec.src : current;
  const trimmed = src.trim();
  if (!trimmed || !/\p{L}/u.test(trimmed)) return null;
  const tr = translateKnown(trimmed.replace(/\s+/g, ' '), lang);
  if (tr === null) return null;
  const lead = src.match(/^\s*/)?.[0] ?? '', tail = src.match(/\s*$/)?.[0] ?? '';
  return { src, out: lead + tr + tail };
}
function skipped(el: Element | null) { return !el || SKIP.has(el.tagName) || el.closest('[translate="no"]') !== null; }
function doText(node: Text, lang: Language) {
  if (skipped(node.parentElement)) return;
  const rec = textSource.get(node);
  const next = translateString(node.data, rec, lang);
  if (!next) { if (rec && node.data !== rec.out) textSource.delete(node); return; }
  textSource.set(node, next);
  if (node.data !== next.out) node.data = next.out;
}
function doAttrs(el: Element, lang: Language) {
  if (skipped(el)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v === null) continue;
    let map = attrSource.get(el);
    const next = translateString(v, map?.get(a), lang);
    if (!next) continue;
    if (!map) { map = new Map(); attrSource.set(el, map); }
    map.set(a, next);
    if (v !== next.out) el.setAttribute(a, next.out);
  }
}
function doTree(root: Node, lang: Language) {
  if (root.nodeType === 3) { doText(root as Text, lang); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9) return;
  if (root.nodeType === 1) doAttrs(root as Element, lang);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) n.nodeType === 3 ? doText(n as Text, lang) : doAttrs(n as Element, lang);
}

let observer: MutationObserver | null = null;
let titleSrc = '';
function doTitle(lang: Language) {
  const cur = document.title;
  const rec = titleSrc ? { src: titleSrc, out: '' } : undefined;
  const base = cur.split(' · ')[0] ?? cur;
  if (rec && translateKnown(base, lang) === null && base !== titleSrc) titleSrc = '';
  const src = titleSrc || base;
  const tr = translateKnown(src, lang);
  if (tr === null) return;
  titleSrc = src;
  const rest = cur.includes(' · ') ? cur.slice(cur.indexOf(' · ')) : '';
  const next = tr + rest;
  if (next !== cur) document.title = next;
}
/** Starts translating the live page; call once on the client after hydration. */
export function startPageTranslation() {
  if (observer || typeof document === 'undefined') return;
  const run = () => { const lang = readLanguage(); observer?.disconnect(); doTree(document.body, lang); doTitle(lang); observe(); document.documentElement.classList.remove('i18n-pending'); };
  const observe = () => observer?.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
  observer = new MutationObserver((muts) => {
    const lang = readLanguage();
    observer?.disconnect();
    for (const m of muts) {
      if (m.type === 'childList') m.addedNodes.forEach((n) => doTree(n, lang));
      else if (m.type === 'characterData') doText(m.target as Text, lang);
      else doAttrs(m.target as Element, lang);
    }
    doTitle(lang);
    observe();
  });
  new MutationObserver(() => doTitle(readLanguage())).observe(document.head, { subtree: true, childList: true, characterData: true });
  listeners.add(run);
  run();
}

const listeners = new Set<() => void>();
export function readLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  const v = localStorage.getItem(LANGUAGE_KEY);
  return LANGUAGES.some((l) => l.value === v) ? (v as Language) : DEFAULT_LANGUAGE;
}
export function setLanguage(lang: Language) {
  localStorage.setItem(LANGUAGE_KEY, lang);
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }

export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, readLanguage, () => DEFAULT_LANGUAGE);
}
/** Returns a translator for the current device language. */
export function useT() {
  const lang = useLanguage();
  return (text: string) => translate(text, lang);
}
