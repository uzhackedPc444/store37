import { useState, type FormEvent } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Wallet, CreditCard, TrendingDown, TrendingUp, Plus, Download, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeQuery, useStoreAction } from '@/lib/store/queries';
import { money, dateTime, exportCSV } from '@/lib/store/domain';
import { Empty, Modal, PageHeading, SubmitButton, numberValue, textValue } from './common';

const kindLabel: Record<string, string> = {
  sale: 'Savdo tushumi',
  repayment: 'Qarz to‘lovi',
  other_income: 'Boshqa daromad',
  expense: 'Xarajat',
  purchase: 'Ta’minotchi to‘lovi',
  refund: 'Qaytarish',
};

export function FinancePage() {
  const { data } = useSuspenseQuery(storeQuery());
  const action = useStoreAction();
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState('all');
  const [method, setMethod] = useState('all');
  const [modal, setModal] = useState<'expense' | 'other_income' | null>(null);

  const m = data.metrics;
  const filtered = data.transactions.filter((t) => {
    if (kind !== 'all' && t.kind !== kind) return false;
    if (method !== 'all' && t.method !== method) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [t.description, t.category, kindLabel[t.kind] ?? t.kind].some((v) => v.toLowerCase().includes(q));
  });

  async function submitEntry(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!modal) return;
    const f = new FormData(e.currentTarget);
    try {
      await action.mutateAsync({
        action: modal,
        payload: {
          amount: numberValue(f, 'amount'),
          method: textValue(f, 'method'),
          category: textValue(f, 'category') || 'Boshqa',
          description: textValue(f, 'description'),
        },
      });
      setModal(null);
    } catch {}
  }

  return (
    <>
      <PageHeading title="Moliya va kassa" subtitle="Naqd va karta qoldiqlari, xarajatlar va barcha pul harakatlari.">
        <Button variant="outline" size="sm" onClick={() => exportCSV('moliya', filtered.map((t) => ({ Turi: kindLabel[t.kind] ?? t.kind, Kategoriya: t.category, Usul: t.method === 'card' ? 'Karta' : 'Naqd', Summa: t.amount, Izoh: t.description, Sana: t.created_at })))}>
          <Download />Eksport
        </Button>
        <Button variant="outline" size="sm" onClick={() => setModal('other_income')}><Plus />Boshqa daromad</Button>
        <Button size="sm" onClick={() => setModal('expense')}><Plus />Xarajat qo‘shish</Button>
      </PageHeading>
      <div className="kpi-grid">
        <div className="panel kpi"><div className="kpi-title">Naqd kassa qoldig‘i<span className="metric-icon"><Wallet size={15} /></span></div><div className="kpi-value">{money(m.cash_balance)}<small>so‘m</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Karta qoldig‘i<span className="metric-icon blue"><CreditCard size={15} /></span></div><div className="kpi-value">{money(m.card_balance)}<small>so‘m</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Bugungi xarajatlar<span className="metric-icon amber"><TrendingDown size={15} /></span></div><div className="kpi-value">{money(m.expenses)}<small>so‘m</small></div></div>
        <div className="panel kpi"><div className="kpi-title">Bugungi sof foyda<span className="metric-icon violet"><TrendingUp size={15} /></span></div><div className="kpi-value">{money(m.net_profit)}<small>so‘m</small></div></div>
      </div>
      <div className="filter-bar">
        <div className="search-field">
          <Search />
          <input aria-label="Tranzaksiya qidirish" placeholder="Izoh yoki kategoriya…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select aria-label="Operatsiya turi" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="all">Barcha turlar</option>
          {Object.entries(kindLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select aria-label="To‘lov usuli" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="all">Naqd va karta</option>
          <option value="cash">Naqd</option>
          <option value="card">Karta</option>
        </select>
        <span className="filter-spacer" />
        <span className="count-text">{filtered.length} ta operatsiya</span>
      </div>
      <section className="panel">
        {filtered.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Turi</th><th>Kategoriya</th><th>Izoh</th><th>Usul</th><th>Sana</th><th className="numeric">Summa</th></tr></thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td><span className={`badge ${t.amount < 0 ? 'refunded' : t.method === 'card' ? 'card' : ''}`}>{kindLabel[t.kind] ?? t.kind}</span></td>
                    <td>{t.category || '—'}</td>
                    <td className="muted">{t.description || '—'}</td>
                    <td>{t.method === 'card' ? 'Karta' : 'Naqd'}</td>
                    <td className="muted">{dateTime(t.created_at)}</td>
                    <td className={`numeric ${t.amount >= 0 ? 'positive' : 'negative'}`}>{t.amount > 0 ? '+' : ''}{money(t.amount)} so‘m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty title="Moliyaviy harakatlar yo‘q" text="Savdo, xarajat va to‘lov operatsiyalari shu yerda ko‘rinadi." />}
      </section>
      {modal && (
        <Modal title={modal === 'expense' ? 'Xarajat qo‘shish' : 'Boshqa daromad qo‘shish'} open onClose={() => setModal(null)}>
          <form onSubmit={submitEntry}>
            <div className="form-grid">
              <label>Summa (so‘m)<input name="amount" type="number" min="1" step="0.01" required /></label>
              <label>To‘lov turi<select name="method"><option value="cash">Naqd pul</option><option value="card">Plastik karta</option></select></label>
              <label className="full">Kategoriya
                {modal === 'expense' ? (
                  <select name="category">
                    {data.settings.expense_categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    <option value="Boshqa">Boshqa</option>
                  </select>
                ) : <input name="category" defaultValue="Boshqa daromad" required />}
              </label>
              <label className="full">Izoh<textarea name="description" rows={2} placeholder="Operatsiya tafsiloti…" /></label>
            </div>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setModal(null)}>Bekor qilish</Button><SubmitButton pending={action.isPending} /></div>
          </form>
        </Modal>
      )}
    </>
  );
}