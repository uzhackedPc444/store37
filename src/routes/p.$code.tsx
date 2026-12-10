import { createFileRoute, notFound, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useSuspenseQuery, queryOptions } from '@tanstack/react-query';
import { Package, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getPassport } from '@/lib/store/passport.functions';
import { availableStock } from '@/lib/store/passport';
import { money, quantity, pageHead } from '@/lib/store/domain';
import { LANGUAGES, useLanguage, setLanguage, toCyrillic } from '@/lib/store/i18n';
const words: Record<string, [string, string]> = {
  'Mahsulot pasporti': ['Паспорт товара','Product passport'], 'Do‘konda mavjud': ['В наличии','In stock'],
  'Hozircha qolmagan': ['Нет в наличии','Out of stock'], 'Qoldiq': ['Остаток','Remaining stock'],
  'Sotuv narxi': ['Цена продажи','Sale price'], 'Ma’lumotlarni yangilash': ['Обновить данные','Refresh details'],
  'Tavsif': ['Описание','Description'], 'Kategoriya': ['Категория','Category'], 'Brend': ['Бренд','Brand'],
  'Til': ['Язык','Language'], 'Mahsulot topilmadi': ['Товар не найден','Product not found'],
  'Mahsulot olib tashlangan yoki QR havola noto‘g‘ri.': ['Товар удалён или QR-ссылка неверна.','The product was removed or the QR link is invalid.'],
  'Ma’lumotlarni yuklab bo‘lmadi': ['Не удалось загрузить данные','Unable to load details'],
  'Qayta urinish': ['Повторить','Try again'], 'Dona':['шт.','pcs'], 'Gram':['г','g'], 'Kg':['кг','kg'],
  'Litr':['л','L'], 'Metr':['м','m'], 'Pachka':['уп.','pack'], 'Quti':['коробка','box'], 'Qop':['мешок','bag'],
};
function usePassportT() { const lang=useLanguage(); return (text:string) => lang==='uz-cyrl'?toCyrillic(text):lang==='ru'?words[text]?.[0]??text:lang==='en'?words[text]?.[1]??text:text; }
const passportQuery = (code: string) => queryOptions({ queryKey: ['passport', code], queryFn: async () => {
  const data = await getPassport({ data: { code } });
  if (!data) throw notFound();
  return data;
}, staleTime: 0, retry: false });
export const Route = createFileRoute('/p/$code')({
  loader: ({ context, params }) => {
    if (!/^[\w-]{1,120}$/.test(params.code)) throw notFound();
    return context.queryClient.ensureQueryData(passportQuery(params.code));
  },
  head: ({ loaderData }) => ({ ...pageHead(loaderData?.name ?? 'Mahsulot pasporti', 'Mahsulotning joriy narxi, birligi va do‘kondagi qoldig‘i.'), ...(loaderData?.imageUrl?.startsWith('https://') ? { meta: [...pageHead(loaderData.name,'Mahsulotning joriy narxi va qoldig‘i.').meta, {property:'og:image',content:loaderData.imageUrl},{name:'twitter:image',content:loaderData.imageUrl}] } : {}) }),
  component: PassportPage,
  notFoundComponent: MissingProduct,
  errorComponent: PassportError,
});
function MissingProduct(){const t=usePassportT();return <main className="passport-page"><section className="passport-card passport-message"><Package size={48}/><h1>{t('Mahsulot topilmadi')}</h1><p>{t('Mahsulot olib tashlangan yoki QR havola noto‘g‘ri.')}</p></section></main>;}
function PassportError({ reset }: ErrorComponentProps){const t=usePassportT();const router=useRouter();return <main className="passport-page"><section className="passport-card passport-message"><h1>{t('Ma’lumotlarni yuklab bo‘lmadi')}</h1><button onClick={()=>{void router.invalidate().then(reset);}}>{t('Qayta urinish')}</button></section></main>;}
function PassportPage() {
  const { code } = Route.useParams();
  const { data: p, refetch, isFetching } = useSuspenseQuery(passportQuery(code));
  const [imageFailed,setImageFailed]=useState(false);
  const [ready,setReady]=useState(false);useEffect(()=>setReady(true),[]);
  const lang=useLanguage();const t=usePassportT();const inStock=availableStock(p.stock);
  return <main className="passport-page"><div className="passport-wrap">
    <header className="passport-header"><div><strong>{p.store_name}</strong><p>{t('Mahsulot pasporti')}</p></div><select disabled={!ready} aria-label={t('Til')} value={lang} onChange={e=>{const next=LANGUAGES.find(l=>l.value===e.target.value);if(next)setLanguage(next.value);}}>{LANGUAGES.map(l=><option key={l.value} value={l.value}>{l.label}</option>)}</select></header>
    <article className="passport-card"><div className="passport-photo">{p.imageUrl&&!imageFailed?<img src={p.imageUrl} alt={p.name} width={560} height={420} fetchPriority="high" onError={()=>setImageFailed(true)}/>:<Package size={72} aria-label={p.name}/>}</div>
    <div className="passport-body"><span className="passport-sku">{p.sku}</span><h1>{p.name}</h1>
    <div className={`passport-status ${inStock?'available':'unavailable'}`}>{inStock?<CheckCircle2 size={18}/>:<XCircle size={18}/>} {t(inStock?'Do‘konda mavjud':'Hozircha qolmagan')}</div>
    <div className="passport-facts"><div><p>{t('Sotuv narxi')}</p><strong>{money(p.selling_price)} <small>so‘m / {t(p.unit)}</small></strong></div><div><p>{t('Qoldiq')}</p><strong data-testid="passport-stock">{quantity(Math.max(0,p.stock))} <small>{t(p.unit)}</small></strong></div></div>
    {p.description&&<section><h2>{t('Tavsif')}</h2><p className="passport-description">{p.description}</p></section>}
    {(p.category||p.brand)&&<dl className="passport-details">{p.category&&<><dt>{t('Kategoriya')}</dt><dd>{p.category}</dd></>}{p.brand&&<><dt>{t('Brend')}</dt><dd>{p.brand}</dd></>}</dl>}
    <button className="passport-refresh" disabled={isFetching} onClick={()=>void refetch()}><RefreshCw size={16}/>{t('Ma’lumotlarni yangilash')}</button>
    </div></article>
  </div></main>;
}
