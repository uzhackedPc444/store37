import { useState, type FormEvent } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Search, Download, Printer, RotateCcw, Plus, Users, CircleDollarSign, Banknote, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeQuery, useStoreAction } from '@/lib/store/queries';
import { money, quantity, dateTime, exportCSV } from '@/lib/store/domain';
import type { Customer, Debt, Sale } from '@/lib/store/types';
import { Empty, Modal, PageHeading, SubmitButton, numberValue, textValue } from './common';
import { ReceiptDialog } from './printing';

function saleBadge(s: Sale) {
  if (s.status === 'refunded') return { cls: 'refunded', text: 'Qaytarilgan' };
  if (s.debt > 0) return { cls: 'debt', text: 'Qarz' };
  if (s.card > 0 && s.cash > 0) return { cls: 'mixed', text: 'Aralash' };
  if (s.card > 0) return { cls: 'card', text: 'Karta' };
  return { cls: '', text: 'Naqd' };
}

export function SalesPage() {
  const { data } = useSuspenseQuery(storeQuery());
  const action = useStoreAction();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [receipt, setReceipt] = useState<Sale | null>(null);

  const filtered = data.sales.filter((s) => {
    if (status === 'completed' && s.status !== 'completed') return false;
    if (status === 'refunded' && s.status !== 'refunded') return false;
    if (status === 'debt' && s.debt <= 0) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return s.receipt.toLowerCase().includes(q) || (s.customer ?? '').toLowerCase().includes(q);
  });

  return (
    <>
      <PageHeading title="Sotuvlar tarixi" subtitle="Yakunlangan cheklar, to‘lov tafsilotlari va qaytarish operatsiyalari.">
        <Button variant="outline" size="sm" onClick={() => exportCSV('sotuvlar', filtered.map((s) => ({ Chek: s.receipt, Mijoz: s.customer ?? '', Jami: s.total, Chegirma: s.discount, Naqd: s.cash, Karta: s.card, Qarz: s.debt, Holat: s.status, Sana: s.created_at })))}>
          <Download />Eksport
        </Button>
      </PageHeading>
      <div className="filter-bar">
        <div className="search-field">
          <Search />
          <input aria-label="Chek yoki mijoz qidirish" placeholder="Chek raqami yoki mijoz nomi…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select aria-label="Sotuv holati" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Barcha sotuvlar</option>
          <option value="completed">Yakunlangan</option>
          <option value="debt">Qarzli</option>
          <option value="refunded">Qaytarilgan</option>
        </select>
        <span className="filter-spacer" />
        <span className="count-text">{filtered.length} ta sotuv</span>
      </div>
      <section className="panel">
        {filtered.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Chek</th>
                  <th>Mijoz</th>
                  <th>Sana</th>
                  <th>To‘lov turi</th>
                  <th className="numeric">Jami</th>
                  <th className="numeric">Foyda</th>
                  <th className="numeric">Amallar</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const b = saleBadge(s);
                  const profit = s.status === 'refunded' ? 0 : s.total - s.cost;
                  return (
                    <tr key={s.id}>
                      <td className="mono">{s.receipt}</td>
                      <td>{s.customer || <span className="muted">Naqd mijoz</span>}</td>
                      <td className="muted">{dateTime(s.created_at)}</td>
                      <td><span className={`badge ${b.cls}`}>{b.text}</span></td>
                      <td className="numeric">{money(s.total)} <span className="muted">so‘m</span></td>
                      <td className={`numeric ${profit >= 0 ? 'positive' : 'negative'}`}>{money(profit)}</td>
                      <td>
                        <div className="row-actions">
                          <Button variant="ghost" size="icon" title="Chekni ko‘rish" aria-label={`${s.receipt} cheki`} onClick={() => setReceipt(s)}><Printer /></Button>
                          {s.status === 'completed' && (
                            <Button variant="ghost" size="icon" title="Qaytarish" aria-label={`${s.receipt} qaytarish`} disabled={action.isPending} onClick={() => { if (window.confirm(`${s.receipt} sotuvini qaytarishni tasdiqlaysizmi? Zaxira tiklanadi.`)) action.mutate({ action: 'refund', payload: { id: s.id } }); }}>
                              <RotateCcw />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <Empty title="Sotuvlar topilmadi" text="Yakunlangan savdolar shu yerda aks etadi." />}
      </section>
      {receipt && <ReceiptDialog sale={receipt} settings={data.settings} onClose={() => setReceipt(null)} />}
    </>
  );
}

export function DebtsPage() {
  const { data } = useSuspenseQuery(storeQuery());
  const action = useStoreAction();
  const [tab, setTab] = useState<'debts' | 'customers'>('debts');
  const [search, setSearch] = useState('');
  const [repayDebt, setRepayDebt] = useState<Debt | null>(null);
  const [historyDebt, setHistoryDebt] = useState<Debt | null>(null);
  const [customerModal, setCustomerModal] = useState<Customer | 'new' | null>(null);

  const activeDebts = data.debts.filter((d) => d.amount - d.paid > 0);
  const filteredDebts = data.debts.filter((d) => !search.trim() || [d.customer, d.phone, d.receipt].some((v) => v.toLowerCase().includes(search.toLowerCase())));
  const filteredCustomers = data.customers.filter((c) => !search.trim() || [c.name, c.phone, c.address].some((v) => v.toLowerCase().includes(search.toLowerCase())));

  async function submitRepayment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!repayDebt) return;
    const f = new FormData(e.currentTarget);
    try {
      await action.mutateAsync({ action: 'repayment', payload: { debt_id: repayDebt.id, amount: numberValue(f, 'amount'), method: textValue(f, 'method') } });
      setRepayDebt(null);
    } catch {}
  }

  async function submitCustomer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const id = customerModal && customerModal !== 'new' ? customerModal.id : '';
    try {
      await action.mutateAsync({ action: 'customer', payload: { id, name: textValue(f, 'name'), phone: textValue(f, 'phone'), address: textValue(f, 'address'), notes: textValue(f, 'notes') } });
      setCustomerModal(null);
    } catch {}
  }

  return (
    <>
      <PageHeading title="Qarzlar va mijozlar" subtitle="Nasiya savdolar, qarz to‘lovlari va mijozlar ro‘yxati.">
        <Button variant="outline" size="sm" onClick={() => exportCSV('qarzlar', filteredDebts.map((d) => ({ Mijoz: d.customer, Telefon: d.phone, Chek: d.receipt, Qarz: d.amount, Tolangan: d.paid, Qoldiq: d.amount - d.paid, Muddat: d.due_date ?? '' })))}>
          <Download />Eksport
        </Button>
        <Button size="sm" onClick={() => setCustomerModal('new')}><Plus />Yangi mijoz</Button>
      </PageHeading>
      <div className="kpi-grid">
        <div className="panel kpi"><div className="kpi-title">Jami qarzdorlik<span className="metric-icon amber"><CircleDollarSign size={15} /></span></div><div className="kpi-value">{money(data.metrics.outstanding_debt)}<small>so‘m</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Faol qarz yozuvlari<span className="metric-icon blue"><History size={15} /></span></div><div className="kpi-value">{quantity(activeDebts.length)}<small>ta</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Bugungi qarz to‘lovlari<span className="metric-icon"><Banknote size={15} /></span></div><div className="kpi-value">{money(data.metrics.repayments)}<small>so‘m</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Mijozlar soni<span className="metric-icon violet"><Users size={15} /></span></div><div className="kpi-value">{quantity(data.customers.length)}<small>nafar</small></div></div>
      </div>
      <div className="filter-bar">
        <div className="segment">
          <Button variant="ghost" className={tab === 'debts' ? 'selected' : ''} onClick={() => setTab('debts')}>Qarzlar ({data.debts.length})</Button>
          <Button variant="ghost" className={tab === 'customers' ? 'selected' : ''} onClick={() => setTab('customers')}>Mijozlar ({data.customers.length})</Button>
        </div>
        <div className="search-field">
          <Search />
          <input aria-label="Mijoz yoki chek qidirish" placeholder="Mijoz nomi, telefon yoki chek…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      {tab === 'debts' ? (
        <section className="panel">
          {filteredDebts.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Mijoz</th><th>Chek</th><th className="numeric">Jami qarz</th><th className="numeric">To‘langan</th><th className="numeric">Qoldiq</th><th>Muddat</th><th className="numeric">Amallar</th></tr>
                </thead>
                <tbody>
                  {filteredDebts.map((d) => {
                    const rem = Math.max(0, d.amount - d.paid);
                    return (
                      <tr key={d.id}>
                        <td><strong>{d.customer}</strong><div className="muted text-xs">{d.phone}</div></td>
                        <td className="mono">{d.receipt}</td>
                        <td className="numeric">{money(d.amount)}</td>
                        <td className="numeric positive">{money(d.paid)}</td>
                        <td className={`numeric ${rem > 0 ? 'warning-text' : 'muted'}`}>{money(rem)}</td>
                        <td className="muted">{d.due_date || '—'}</td>
                        <td>
                          <div className="row-actions">
                            <Button variant="ghost" size="icon" title="To‘lov tarixi" onClick={() => setHistoryDebt(d)}><History /></Button>
                            {rem > 0 && <Button size="sm" variant="outline" onClick={() => setRepayDebt(d)}>To‘lov</Button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Qarz yozuvlari yo‘q" text="Nasiyaga sotuv qilinganda shu yerda ko‘rinadi." />}
        </section>
      ) : (
        <section className="panel">
          {filteredCustomers.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Mijoz</th><th>Telefon</th><th>Manzil</th><th className="numeric">Qarz qoldig‘i</th><th className="numeric">Amallar</th></tr></thead>
                <tbody>
                  {filteredCustomers.map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.name}</strong>{c.notes && <div className="muted text-xs">{c.notes}</div>}</td>
                      <td>{c.phone || '—'}</td>
                      <td className="muted">{c.address || '—'}</td>
                      <td className={`numeric ${c.debt > 0 ? 'warning-text' : 'muted'}`}>{money(c.debt)} so‘m</td>
                      <td className="numeric"><Button variant="ghost" size="sm" onClick={() => setCustomerModal(c)}>Tahrirlash</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Mijozlar yo‘q" text="Yangi mijoz qo‘shing." />}
        </section>
      )}
      {repayDebt && (
        <Modal title="Qarz to‘lovini qabul qilish" open onClose={() => setRepayDebt(null)}>
          <form onSubmit={submitRepayment}>
            <div className="payment-summary"><span>{repayDebt.customer} · {repayDebt.receipt}</span><strong>{money(repayDebt.amount - repayDebt.paid)} so‘m</strong></div>
            <div className="form-grid">
              <label>To‘lov summasi (so‘m)<input name="amount" type="number" min="1" max={repayDebt.amount - repayDebt.paid} step="0.01" defaultValue={repayDebt.amount - repayDebt.paid} required /></label>
              <label>To‘lov turi<select name="method"><option value="cash">Naqd pul</option><option value="card">Plastik karta</option></select></label>
            </div>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setRepayDebt(null)}>Bekor qilish</Button><SubmitButton pending={action.isPending} label="Qabul qilish" /></div>
          </form>
        </Modal>
      )}
      {historyDebt && (
        <Modal title={`${historyDebt.customer} — to‘lovlar tarixi`} open onClose={() => setHistoryDebt(null)}>
          {historyDebt.payments.length ? (
            <div className="table-wrap"><table className="data-table"><thead><tr><th>Sana</th><th>Usul</th><th className="numeric">Summa</th></tr></thead><tbody>{historyDebt.payments.map((p, i) => <tr key={i}><td className="muted">{dateTime(p.created_at)}</td><td>{p.method === 'card' ? 'Karta' : 'Naqd'}</td><td className="numeric positive">{money(p.amount)} so‘m</td></tr>)}</tbody></table></div>
          ) : <Empty title="Hali to‘lovlar yo‘q" />}
        </Modal>
      )}
      {customerModal && (
        <Modal title={customerModal === 'new' ? 'Yangi mijoz' : 'Mijozni tahrirlash'} open onClose={() => setCustomerModal(null)}>
          <form onSubmit={submitCustomer}>
            <div className="form-grid">
              <label className="full">Ism-familiya<input name="name" defaultValue={customerModal === 'new' ? '' : customerModal.name} required /></label>
              <label>Telefon<input name="phone" type="tel" defaultValue={customerModal === 'new' ? '' : customerModal.phone} /></label>
              <label>Manzil<input name="address" defaultValue={customerModal === 'new' ? '' : customerModal.address} /></label>
              <label className="full">Izoh<textarea name="notes" rows={2} defaultValue={customerModal === 'new' ? '' : customerModal.notes} /></label>
            </div>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setCustomerModal(null)}>Bekor qilish</Button><SubmitButton pending={action.isPending} /></div>
          </form>
        </Modal>
      )}
    </>
  );
}