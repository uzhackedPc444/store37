import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Bell, CheckCheck, TriangleAlert, PackageX, CheckCircle2, Search, Eye, Shield, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeQuery, useStoreAction } from '@/lib/store/queries';
import { dateTime, quantity } from '@/lib/store/domain';
import { Empty, Modal, PageHeading } from './common';

const actionLabel: Record<string, string> = {
  product: 'Mahsulot saqlandi',
  archive: 'Arxiv holati o‘zgardi',
  movement: 'Ombor harakati',
  sale: 'Sotuv yakunlandi',
  refund: 'Sotuv qaytarildi',
  customer: 'Mijoz saqlandi',
  repayment: 'Qarz to‘lovi',
  expense: 'Xarajat kiritildi',
  other_income: 'Boshqa daromad',
  supplier: 'Ta’minotchi saqlandi',
  purchase: 'Xarid qabul qilindi',
  supplier_payment: 'Ta’minotchiga to‘lov',
  category: 'Kategoriya qo‘shildi',
  settings: 'Sozlamalar yangilandi',
  read_notifications: 'Bildirishnomalar o‘qildi',
  report: 'Kunlik hisobot tasdiqlandi',
};

export function NotificationsPage() {
  const { data } = useSuspenseQuery(storeQuery());
  const action = useStoreAction();
  const [filter, setFilter] = useState<'all' | 'unread' | 'out' | 'low'>('all');

  const unreadCount = data.notifications.filter((n) => !n.read_at).length;
  const items = data.notifications.filter((n) => {
    if (filter === 'unread') return !n.read_at;
    if (filter === 'out') return n.severity === 'out';
    if (filter === 'low') return n.severity === 'low';
    return true;
  });

  return (
    <>
      <PageHeading title="Bildirishnomalar" subtitle="Kam qolgan va tugagan mahsulotlar bo‘yicha avtomatik ogohlantirishlar.">
        {unreadCount > 0 && (
          <Button size="sm" variant="outline" disabled={action.isPending} onClick={() => action.mutate({ action: 'read_notifications', payload: {} })}>
            <CheckCheck /> Barchasini o‘qilgan qilish ({unreadCount})
          </Button>
        )}
        <Button size="sm" asChild>
          <Link to="/warehouse">Omborga o‘tish <ArrowRight size={14} /></Link>
        </Button>
      </PageHeading>

      <div className="filter-bar">
        <div className="segment">
          {[
            { id: 'all', label: 'Barchasi' },
            { id: 'unread', label: `O‘qilmagan (${unreadCount})` },
            { id: 'out', label: 'Tugagan' },
            { id: 'low', label: 'Kam qolgan' },
          ].map((tab) => (
            <Button key={tab.id} variant="ghost" className={filter === tab.id ? 'selected' : ''} onClick={() => setFilter(tab.id as typeof filter)}>
              {tab.label}
            </Button>
          ))}
        </div>
        <div className="filter-spacer" />
        <span className="count-text">{items.length} ta xabarnoma</span>
      </div>

      <section className="panel notification-list">
        {items.length ? (
          items.map((n) => {
            const isOut = n.severity === 'out';
            const isResolved = n.severity === 'resolved';
            return (
              <div key={n.id} className={`list-item${!n.read_at ? ' notification-unread' : ''}`}>
                <span className={`notification-icon ${isOut ? 'out' : isResolved ? 'resolved' : ''}`}>
                  {isOut ? <PackageX size={18} /> : isResolved ? <CheckCircle2 size={18} /> : <TriangleAlert size={18} />}
                </span>
                <div className="grow">
                  <strong>{n.product}</strong>
                  <small>{n.message} · Joriy qoldiq: {quantity(n.stock)} (min. {quantity(n.min_stock)}) · {dateTime(n.created_at)}</small>
                </div>
                {!n.read_at ? (
                  <Button size="sm" variant="outline" disabled={action.isPending} onClick={() => action.mutate({ action: 'read_notifications', payload: { id: n.id } })}>
                    <Bell size={13} /> O‘qildi
                  </Button>
                ) : (
                  <span className="muted text-xs">O‘qilgan</span>
                )}
              </div>
            );
          })
        ) : (
          <Empty title="Bildirishnomalar yo‘q" text="Zaxira chegarasiga yetgan mahsulotlar haqida ogohlantirishlar shu yerda ko‘rinadi." />
        )}
      </section>
    </>
  );
}

export function AuditPage() {
  const { data } = useSuspenseQuery(storeQuery());
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [selected, setSelected] = useState<(typeof data.audit)[number] | null>(null);

  const items = data.audit.filter((row) => {
    if (type !== 'all' && row.action !== type) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const label = actionLabel[row.action] ?? row.action;
    return [label, row.action, row.entity_id ?? ''].some((v) => v.toLowerCase().includes(q));
  });

  return (
    <>
      <PageHeading title="Audit jurnali" subtitle="Tizimda bajarilgan barcha muhim amallarning o‘zgarmas tarixi." />

      <div className="filter-bar">
        <div className="search-field">
          <Search />
          <input aria-label="Audit qidiruvi" placeholder="Amal yoki yozuv ID bo‘yicha qidirish…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select aria-label="Amal turi" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">Barcha amallar</option>
          {Object.entries(actionLabel).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <div className="filter-spacer" />
        <span className="count-text">{items.length} ta yozuv</span>
      </div>

      <section className="panel">
        {items.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Amal</th>
                  <th>Yozuv ID</th>
                  <th>Sana va vaqt</th>
                  <th className="numeric">Tafsilot</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <span className="activity-label">
                        <Shield />
                        {actionLabel[row.action] ?? row.action}
                      </span>
                    </td>
                    <td className="mono muted">{row.entity_id ? row.entity_id.slice(0, 8) : '—'}</td>
                    <td className="muted">{dateTime(row.created_at)}</td>
                    <td className="numeric">
                      <div className="row-actions">
                        <Button variant="ghost" size="icon" aria-label="Tafsilotlarni ko‘rish" onClick={() => setSelected(row)}>
                          <Eye />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="Audit yozuvlari topilmadi" text="Savdo, ombor va moliya operatsiyalari avtomatik qayd etiladi." />
        )}
      </section>

      {selected && (
        <Modal title={actionLabel[selected.action] ?? selected.action} open onClose={() => setSelected(null)}>
          <div className="grid gap-4">
            <div className="form-note">
              Vaqt: <strong>{dateTime(selected.created_at)}</strong> · ID: <span className="mono">{selected.entity_id || '—'}</span>
            </div>
            {selected.before_data != null && (
              <div>
                <div className="mb-1.5 text-xs text-muted-foreground">Avvalgi holat</div>
                <pre className="audit-json">{JSON.stringify(selected.before_data, null, 2)}</pre>
              </div>
            )}
            <div>
              <div className="mb-1.5 text-xs text-muted-foreground">Yangi holat / natija</div>
              <pre className="audit-json">{JSON.stringify(selected.after_data, null, 2)}</pre>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}