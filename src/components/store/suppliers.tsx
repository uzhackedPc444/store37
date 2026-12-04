import { useState, type FormEvent } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Plus, Search, Download, Truck, ShoppingBag, CircleDollarSign, Wallet, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeQuery, useStoreAction } from '@/lib/store/queries';
import { money, quantity, dateTime, exportCSV } from '@/lib/store/domain';
import type { Purchase, Supplier } from '@/lib/store/types';
import { Empty, Modal, PageHeading, ProductOptions, SubmitButton, numberValue, textValue } from './common';
import { toast } from 'sonner';

interface PurchaseRow { product_id: string; quantity: number; price: number }

export function SuppliersPage() {
  const { data } = useSuspenseQuery(storeQuery());
  const action = useStoreAction();
  const [tab, setTab] = useState<'suppliers' | 'purchases'>('suppliers');
  const [search, setSearch] = useState('');
  const [supplierModal, setSupplierModal] = useState<Supplier | 'new' | null>(null);
  const [purchaseModal, setPurchaseModal] = useState(false);
  const [payPurchase, setPayPurchase] = useState<Purchase | null>(null);
  const [rows, setRows] = useState<PurchaseRow[]>([{ product_id: '', quantity: 1, price: 0 }]);

  const filteredSuppliers = data.suppliers.filter((s) => !search.trim() || [s.name, s.phone, s.address].some((v) => v.toLowerCase().includes(search.toLowerCase())));
  const filteredPurchases = data.purchases.filter((p) => !search.trim() || p.supplier.toLowerCase().includes(search.toLowerCase()));
  const purchaseTotal = rows.reduce((sum, r) => sum + (r.product_id ? r.quantity * r.price : 0), 0);

  async function submitSupplier(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const id = supplierModal && supplierModal !== 'new' ? supplierModal.id : '';
    try {
      await action.mutateAsync({ action: 'supplier', payload: { id, name: textValue(f, 'name'), phone: textValue(f, 'phone'), address: textValue(f, 'address'), notes: textValue(f, 'notes') } });
      setSupplierModal(null);
    } catch {}
  }

  async function submitPurchase(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const items = rows.filter((r) => r.product_id && r.quantity > 0);
    if (!items.length) { toast.error('Kamida bitta mahsulot tanlang'); return; }
    const paid = numberValue(f, 'paid');
    if (paid < 0 || paid > purchaseTotal) { toast.error('To‘lov summasi xarid summasidan oshmasligi kerak'); return; }
    try {
      await action.mutateAsync({ action: 'purchase', payload: { supplier_id: textValue(f, 'supplier_id'), items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity, price: i.price })), paid, method: textValue(f, 'method') } });
      setPurchaseModal(false);
      setRows([{ product_id: '', quantity: 1, price: 0 }]);
    } catch {}
  }

  async function submitSupplierPayment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!payPurchase) return;
    const f = new FormData(e.currentTarget);
    try {
      await action.mutateAsync({ action: 'supplier_payment', payload: { purchase_id: payPurchase.id, amount: numberValue(f, 'amount'), method: textValue(f, 'method') } });
      setPayPurchase(null);
    } catch {}
  }

  return (
    <>
      <PageHeading title="Ta’minotchilar va xaridlar" subtitle="Ta’minotchilar bazasi, kirim xaridlari va qarzdorlik nazorati.">
        <Button variant="outline" size="sm" onClick={() => exportCSV('xaridlar', filteredPurchases.map((p) => ({ Taminotchi: p.supplier, Jami: p.total, Tolangan: p.paid, Qoldiq: p.total - p.paid, Sana: p.created_at })))}>
          <Download />Eksport
        </Button>
        <Button variant="outline" size="sm" onClick={() => setSupplierModal('new')}><Plus />Ta’minotchi</Button>
        <Button size="sm" onClick={() => { setRows([{ product_id: '', quantity: 1, price: 0 }]); setPurchaseModal(true); }}><Plus />Yangi xarid</Button>
      </PageHeading>
      <div className="kpi-grid">
        <div className="panel kpi"><div className="kpi-title">Ta’minotchilar<span className="metric-icon"><Truck size={15} /></span></div><div className="kpi-value">{quantity(data.suppliers.length)}<small>ta</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Xaridlar soni<span className="metric-icon blue"><ShoppingBag size={15} /></span></div><div className="kpi-value">{quantity(data.purchases.length)}<small>ta</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Ta’minotchilarga qarz<span className="metric-icon amber"><CircleDollarSign size={15} /></span></div><div className="kpi-value">{money(data.metrics.supplier_debt)}<small>so‘m</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Bugungi to‘lovlar<span className="metric-icon violet"><Wallet size={15} /></span></div><div className="kpi-value">{money(data.metrics.purchase_payments)}<small>so‘m</small></div></div>
      </div>
      <div className="filter-bar">
        <div className="segment">
          <Button variant="ghost" className={tab === 'suppliers' ? 'selected' : ''} onClick={() => setTab('suppliers')}>Ta’minotchilar ({data.suppliers.length})</Button>
          <Button variant="ghost" className={tab === 'purchases' ? 'selected' : ''} onClick={() => setTab('purchases')}>Xaridlar ({data.purchases.length})</Button>
        </div>
        <div className="search-field">
          <Search />
          <input aria-label="Ta’minotchi qidirish" placeholder="Ta’minotchi nomi yoki telefon…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      {tab === 'suppliers' ? (
        <section className="panel">
          {filteredSuppliers.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Ta’minotchi</th><th>Telefon</th><th>Manzil</th><th className="numeric">Qarzdorlik</th><th className="numeric">Amallar</th></tr></thead>
                <tbody>
                  {filteredSuppliers.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.name}</strong>{s.notes && <div className="muted text-xs">{s.notes}</div>}</td>
                      <td>{s.phone || '—'}</td>
                      <td className="muted">{s.address || '—'}</td>
                      <td className={`numeric ${s.balance > 0 ? 'warning-text' : 'muted'}`}>{money(s.balance)} so‘m</td>
                      <td className="numeric"><Button variant="ghost" size="sm" onClick={() => setSupplierModal(s)}>Tahrirlash</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Ta’minotchilar yo‘q" text="Yangi ta’minotchi qo‘shing." />}
        </section>
      ) : (
        <section className="panel">
          {filteredPurchases.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Ta’minotchi</th><th>Sana</th><th className="numeric">Jami</th><th className="numeric">To‘langan</th><th className="numeric">Qoldiq</th><th className="numeric">Amallar</th></tr></thead>
                <tbody>
                  {filteredPurchases.map((p) => {
                    const rem = Math.max(0, p.total - p.paid);
                    return (
                      <tr key={p.id}>
                        <td><strong>{p.supplier}</strong></td>
                        <td className="muted">{dateTime(p.created_at)}</td>
                        <td className="numeric">{money(p.total)}</td>
                        <td className="numeric positive">{money(p.paid)}</td>
                        <td className={`numeric ${rem > 0 ? 'warning-text' : 'muted'}`}>{money(rem)}</td>
                        <td className="numeric">{rem > 0 ? <Button size="sm" variant="outline" onClick={() => setPayPurchase(p)}>To‘lash</Button> : <span className="badge">To‘langan</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Xaridlar yo‘q" text="Ta’minotchilardan xarid kiritilganda zaxira avtomatik yangilanadi." />}
        </section>
      )}
      {supplierModal && (
        <Modal title={supplierModal === 'new' ? 'Yangi ta’minotchi' : 'Ta’minotchini tahrirlash'} open onClose={() => setSupplierModal(null)}>
          <form onSubmit={submitSupplier}>
            <div className="form-grid">
              <label className="full">Nomi<input name="name" defaultValue={supplierModal === 'new' ? '' : supplierModal.name} required /></label>
              <label>Telefon<input name="phone" type="tel" defaultValue={supplierModal === 'new' ? '' : supplierModal.phone} /></label>
              <label>Manzil<input name="address" defaultValue={supplierModal === 'new' ? '' : supplierModal.address} /></label>
              <label className="full">Izoh<textarea name="notes" rows={2} defaultValue={supplierModal === 'new' ? '' : supplierModal.notes} /></label>
            </div>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setSupplierModal(null)}>Bekor qilish</Button><SubmitButton pending={action.isPending} /></div>
          </form>
        </Modal>
      )}
      {purchaseModal && (
        <Modal title="Yangi xarid kirimi" open onClose={() => setPurchaseModal(false)}>
          <form onSubmit={submitPurchase}>
            <div className="form-grid">
              <label className="full">Ta’minotchi
                <select name="supplier_id" required>
                  <option value="">Ta’minotchini tanlang</option>
                  {data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <div className="full space-y-2">
                <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Mahsulotlar</span><Button type="button" variant="outline" size="sm" onClick={() => setRows([...rows, { product_id: '', quantity: 1, price: 0 }])}><Plus />Qator qo‘shish</Button></div>
                {rows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-[1fr_1fr_36px] sm:grid-cols-[1fr_80px_110px_32px] gap-2 items-center">
                    <select className="col-span-3 sm:col-span-1" aria-label="Mahsulot" value={row.product_id} onChange={(e) => { const p = data.products.find((x) => x.id === e.target.value); setRows(rows.map((r, i) => i === idx ? { ...r, product_id: e.target.value, price: p ? p.purchase_price : r.price } : r)); }} required>
                      <ProductOptions products={data.products} />
                    </select>
                    <input aria-label="Miqdor" type="number" min="0.001" step="0.001" value={row.quantity} onChange={(e) => setRows(rows.map((r, i) => i === idx ? { ...r, quantity: Number(e.target.value) } : r))} required />
                    <input aria-label="Xarid narxi" type="number" min="0" step="0.01" value={row.price} onChange={(e) => setRows(rows.map((r, i) => i === idx ? { ...r, price: Number(e.target.value) } : r))} required />
                    <Button type="button" variant="ghost" size="icon" disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, i) => i !== idx))}><Trash2 /></Button>
                  </div>
                ))}
              </div>
              <div className="full payment-summary mb-0"><span>Jami xarid summasi</span><strong>{money(purchaseTotal)} so‘m</strong></div>
              <label>Hozir to‘langan (so‘m)<input name="paid" type="number" min="0" max={purchaseTotal} step="0.01" defaultValue={0} /></label>
              <label>To‘lov turi<select name="method"><option value="cash">Naqd pul</option><option value="card">Plastik karta</option></select></label>
            </div>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setPurchaseModal(false)}>Bekor qilish</Button><SubmitButton pending={action.isPending} label="Xaridni saqlash" /></div>
          </form>
        </Modal>
      )}
      {payPurchase && (
        <Modal title="Ta’minotchiga to‘lov" open onClose={() => setPayPurchase(null)}>
          <form onSubmit={submitSupplierPayment}>
            <div className="payment-summary"><span>{payPurchase.supplier}</span><strong>{money(payPurchase.total - payPurchase.paid)} so‘m</strong></div>
            <div className="form-grid">
              <label>To‘lov summasi (so‘m)<input name="amount" type="number" min="1" max={payPurchase.total - payPurchase.paid} step="0.01" defaultValue={payPurchase.total - payPurchase.paid} required /></label>
              <label>To‘lov turi<select name="method"><option value="cash">Naqd pul</option><option value="card">Plastik karta</option></select></label>
            </div>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setPayPurchase(null)}>Bekor qilish</Button><SubmitButton pending={action.isPending} label="To‘lash" /></div>
          </form>
        </Modal>
      )}
    </>
  );
}