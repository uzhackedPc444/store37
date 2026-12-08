import { useEffect, useState, type ReactNode } from 'react';
import { Package, CalendarDays, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { money, quantity, stockStatus, statusText } from '@/lib/store/domain';
import type { Product } from '@/lib/store/types';
import { useT } from '@/lib/store/i18n';
export function Currency({ value }: { value: number }) { return <>{money(value)} <small>so‘m</small></>; }
export function Empty({ title = 'Hozircha ma’lumot yo‘q', text, children }: { title?: string; text?: string; children?: ReactNode }) { const t = useT(); return <div className="empty-state"><Package/><strong>{t(title)}</strong>{text && <p>{t(text)}</p>}{children}</div>; }
export function ProductThumb({ path }: { path?: string | null | undefined }) { const [url, setUrl] = useState(''); useEffect(() => { let active = true; setUrl(''); if (path) supabase.storage.from('product-images').createSignedUrl(path, 1800).then(({ data }) => { if (active && data) setUrl(data.signedUrl); }); return () => { active = false; }; }, [path]); return url ? <img className="product-thumbnail" src={url} alt="Mahsulot"/> : <span className="product-thumbnail"><Package/></span>; }
export function ProductCell({ product }: { product: Product }) { return <div className="product-cell"><ProductThumb path={product.image_path}/><div><strong>{product.name}</strong><small>{product.sku} · {product.category || 'Boshqa'}</small></div></div>; }
export function StockBadge({ product }: { product: Pick<Product, 'stock' | 'min_stock'> }) { const status = stockStatus(product.stock, product.min_stock); return <span className={`badge ${status}`}>{statusText[status]}</span>; }
export function PageHeading({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) { const t = useT(); return <div className="page-heading"><div><h1>{t(title)}</h1>{subtitle && <p>{t(subtitle)}</p>}</div>{children && <div className="heading-actions">{children}</div>}</div>; }
export function DateControl({ value, onChange }: { value: string; onChange: (value: string) => void }) { return <div className="date-control"><CalendarDays size={14}/><input aria-label="Hisobot sanasi" type="date" value={value} onChange={e => onChange(e.target.value)}/></div>; }
export function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) { const t = useT(); return <Dialog open={open} onOpenChange={v => { if (!v) onClose(); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogTitle>{t(title)}</DialogTitle><DialogDescription className="sr-only">{title}</DialogDescription>{children}</DialogContent></Dialog>; }
export function SubmitButton({ pending, label = 'Saqlash' }: { pending: boolean; label?: string }) { const t = useT(); return <Button type="submit" disabled={pending}>{pending && <LoaderCircle className="spinner"/>}{t(label)}</Button>; }
export function Loading() { return <div className="page"><div className="kpi-grid">{[0,1,2,3].map(i => <div key={i} className="skeleton"/>)}</div><div className="skeleton skeleton-chart"/></div>; }
export const textValue = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
export const numberValue = (form: FormData, key: string) => Number(form.get(key) ?? 0);
export function ProductOptions({ products }: { products: Product[] }) { return <><option value="">Mahsulotni tanlang</option>{products.filter(p => !p.archived).map(p => <option key={p.id} value={p.id}>{p.name} ({quantity(p.stock)} {p.unit.toLowerCase()})</option>)}</>; }
