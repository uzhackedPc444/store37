import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Printer, Download, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ownerProfileQuery, storeQuery, useStoreAction } from '@/lib/store/queries';
import { localDate, money, quantity, exportCSV } from '@/lib/store/domain';
import type { Metrics } from '@/lib/store/types';
import { Brand } from './brand';
import { DateControl, Empty, PageHeading } from './common';
import { SalesChart } from './charts';

function ReportSheet({ metrics, storeName, confirmed }: { metrics: Metrics; storeName: string; confirmed: boolean }) {
  return (
    <div className="report-sheet">
      <div className="report-header">
        <div>
          <h2>Kunlik yakuniy hisobot</h2>
          <p className="muted">{storeName} · Sana: {metrics.date} · Asia/Tashkent</p>
        </div>
        <div className="flex items-center gap-3">
          {confirmed && <span className="badge"><CheckCircle2 size={12} />Tasdiqlangan nusxa</span>}
          <Brand />
        </div>
      </div>
      <div className="report-section">
        <h3>Savdo va tushum</h3>
        <div className="report-values">
          <div><span>Jami savdo</span><strong>{money(metrics.revenue)} so‘m</strong></div>
          <div><span>Real pul tushumi (naqd + karta)</span><strong>{money(metrics.received)} so‘m</strong></div>
          <div><span>Naqd tushum</span><strong>{money(metrics.cash)} so‘m</strong></div>
          <div><span>Karta tushumi</span><strong>{money(metrics.card)} so‘m</strong></div>
          <div><span>Yangi nasiya (qarz)</span><strong>{money(metrics.new_debt)} so‘m</strong></div>
          <div><span>Qarz to‘lovlari tushumi</span><strong>{money(metrics.repayments)} so‘m</strong></div>
          <div><span>Chegirmalar</span><strong>{money(metrics.discount)} so‘m</strong></div>
          <div><span>Qaytarilgan savdolar</span><strong>{money(metrics.refunds)} so‘m</strong></div>
        </div>
      </div>
      <div className="report-section">
        <h3>Foyda va xarajatlar</h3>
        <div className="report-values">
          <div><span>Sotilgan tovar tannarxi</span><strong>{money(metrics.cost)} so‘m</strong></div>
          <div><span>Yalpi foyda</span><strong className="positive">{money(metrics.gross_profit)} so‘m</strong></div>
          <div><span>Xarajatlar</span><strong className="negative">{money(metrics.expenses)} so‘m</strong></div>
          <div><span>Sof foyda</span><strong className={metrics.net_profit >= 0 ? 'positive' : 'negative'}>{money(metrics.net_profit)} so‘m</strong></div>
          <div><span>Ta’minotchilarga to‘lovlar</span><strong>{money(metrics.purchase_payments)} so‘m</strong></div>
          <div><span>Sotuvlar soni</span><strong>{quantity(metrics.sale_count)} ta</strong></div>
        </div>
      </div>
      <div className="report-section">
        <h3>Kassa, qarz va ombor holati</h3>
        <div className="report-values">
          <div><span>Naqd kassa qoldig‘i</span><strong>{money(metrics.cash_balance)} so‘m</strong></div>
          <div><span>Karta qoldig‘i</span><strong>{money(metrics.card_balance)} so‘m</strong></div>
          <div><span>Mijozlar qarzdorligi</span><strong>{money(metrics.outstanding_debt)} so‘m</strong></div>
          <div><span>Ta’minotchilarga qarz</span><strong>{money(metrics.supplier_debt)} so‘m</strong></div>
          <div><span>Ombor xarid qiymati</span><strong>{money(metrics.stock_value)} so‘m</strong></div>
          <div><span>Ombordagi zaxira</span><strong>{quantity(metrics.stock_quantity)} birlik</strong></div>
        </div>
      </div>
    </div>
  );
}

export function ReportsPage() {
  const { data: profile } = useSuspenseQuery(ownerProfileQuery());
  const [date, setDate] = useState(localDate());
  const [daysOverride, setDaysOverride] = useState<number | null>(null);
  const days = daysOverride ?? profile.preferences.default_period;
  const [profitMode, setProfitMode] = useState(false);
  const [printing, setPrinting] = useState(false);
  const { data } = useSuspenseQuery(storeQuery(date, days));
  const action = useStoreAction();

  const saved = data.reports.find((r) => r.business_date === date);
  const activeMetrics = saved ? saved.snapshot : data.metrics;

  useEffect(() => {
    if (!printing) return;
    const t = setTimeout(() => { window.print(); setPrinting(false); }, 250);
    return () => clearTimeout(t);
  }, [printing]);

  function confirmDay() {
    if (!window.confirm(`${date} sanasi uchun kunlik hisobotni saqlash va tasdiqlashni xohlaysizmi? Saqlangan tarixiy hisobot o‘zgartirilmaydi.`)) return;
    action.mutate({ action: 'report', payload: { date } });
  }

  return (
    <>
      <PageHeading title="Hisobotlar va tahlil" subtitle="Kunlik yakuniy hisobotlar, foyda dinamikasi va saqlangan tarixiy nusxalar.">
        <DateControl value={date} onChange={setDate} />
        <Button variant="outline" size="sm" onClick={() => exportCSV(`hisobot-${date}`, data.trend.map((d) => ({ Sana: d.date, Savdo: d.revenue, Tushum: d.received, Tannarx: d.cost, Xarajat: d.expenses, Yalpi_foyda: d.gross_profit, Sof_foyda: d.net_profit })))}>
          <Download />Eksport
        </Button>
        <Button variant="outline" size="sm" onClick={() => setPrinting(true)}><Printer />Chop etish</Button>
        {!saved && (
          <Button size="sm" disabled={action.isPending} onClick={confirmDay}><ShieldCheck />Kunni tasdiqlash</Button>
        )}
      </PageHeading>
      <section className="panel mb-6">
        <div className="panel-head">
          <div><h2>{profitMode ? 'Sof foyda dinamikasi' : 'Savdo dinamikasi'}</h2><p>Tanlangan davr bo‘yicha taqqoslash</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="segment">
              <Button variant="ghost" className={!profitMode ? 'selected' : ''} onClick={() => setProfitMode(false)}>Savdo</Button>
              <Button variant="ghost" className={profitMode ? 'selected' : ''} onClick={() => setProfitMode(true)}>Sof foyda</Button>
            </div>
            <div className="segment">
              {[{ n: 7, t: '7 kun' }, { n: 30, t: '30 kun' }, { n: 90, t: '90 kun' }].map((v) => (
                <Button key={v.n} variant="ghost" className={days === v.n ? 'selected' : ''} onClick={() => setDaysOverride(v.n)}>{v.t}</Button>
              ))}
            </div>
          </div>
        </div>
        <div className="chart-area charts-tall"><SalesChart data={data.trend} profit={profitMode} /></div>
      </section>
      <section className="panel panel-body mb-6">
        <ReportSheet metrics={activeMetrics} storeName={data.settings.name} confirmed={Boolean(saved)} />
      </section>
      <section className="panel">
        <div className="table-title"><h2>Saqlangan kunlik hisobotlar</h2><span className="count-text">{data.reports.length} ta nusxa</span></div>
        {data.reports.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Sana</th><th className="numeric">Savdo</th><th className="numeric">Tushum</th><th className="numeric">Xarajat</th><th className="numeric">Sof foyda</th><th>Holat</th><th className="numeric">Ko‘rish</th></tr></thead>
              <tbody>
                {data.reports.map((r) => (
                  <tr key={r.id}>
                    <td className="mono">{r.business_date}</td>
                    <td className="numeric">{money(r.snapshot.revenue)}</td>
                    <td className="numeric">{money(r.snapshot.received)}</td>
                    <td className="numeric">{money(r.snapshot.expenses)}</td>
                    <td className="numeric positive">{money(r.snapshot.net_profit)}</td>
                    <td><span className="badge">{r.confirmed ? 'Tasdiqlangan' : 'Saqlangan'}</span></td>
                    <td className="numeric"><Button variant="ghost" size="sm" onClick={() => setDate(r.business_date)}>Ochish</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty title="Hali saqlangan kunlik hisobot yo‘q" text="Yuqoridagi «Kunni tasdiqlash» tugmasi orqali o‘zgarmas kunlik nusxa saqlang." />}
      </section>
      {printing && createPortal(<div className="print-region"><ReportSheet metrics={activeMetrics} storeName={data.settings.name} confirmed={Boolean(saved)} /></div>, document.body)}
    </>
  );
}