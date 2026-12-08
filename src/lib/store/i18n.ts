// App language, stored per device. Uzbek Latin is the source text; Cyrillic is transliterated,
// Russian and English come from the dictionary and fall back to the Uzbek source.
import { useSyncExternalStore } from 'react';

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

export function translate(text: string, lang: Language): string {
  if (lang === 'uz') return text;
  if (lang === 'uz-cyrl') return toCyrillic(text);
  const entry = DICT[text];
  if (!entry) return text;
  return lang === 'ru' ? entry[0] : entry[1];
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
