import { createFileRoute, redirect, Outlet, Link, useNavigate, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard, ShoppingCart, Receipt, HandCoins, Package, Warehouse, ScanLine,
  Truck, Wallet, FileBarChart2, Bell, Shield, Settings, LogOut, Menu, Search, Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/store/brand";
import { Modal } from "@/components/store/common";
import { supabase } from "@/integrations/supabase/client";
import { ownerProfileQuery, storeQuery } from "@/lib/store/queries";
import { money, quantity } from "@/lib/store/domain";
import { useT } from "@/lib/store/i18n";

const primaryNav = [
  { to: "/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
  { to: "/pos", label: "Savdo", icon: ShoppingCart },
  { to: "/sales", label: "Sotuvlar", icon: Receipt },
  { to: "/debts", label: "Qarz Daftari", icon: HandCoins },
  { to: "/products", label: "Mahsulotlar", icon: Package },
  { to: "/warehouse", label: "Ombor", icon: Warehouse },
  { to: "/scanner", label: "Skaner", icon: ScanLine },
] as const;

const secondaryNav = [
  { to: "/suppliers", label: "Ta’minotchilar", icon: Truck },
  { to: "/finance", label: "Moliya", icon: Wallet },
  { to: "/reports", label: "Hisobotlar", icon: FileBarChart2 },
  { to: "/notifications", label: "Bildirishnomalar", icon: Bell },
  { to: "/audit", label: "Audit jurnali", icon: Shield },
  { to: "/settings", label: "Sozlamalar", icon: Settings },
] as const;

const mobileNav = [
  { to: "/dashboard", label: "Boshqaruv", icon: LayoutDashboard },
  { to: "/pos", label: "Savdo", icon: ShoppingCart },
  { to: "/products", label: "Mahsulot", icon: Package },
  { to: "/warehouse", label: "Ombor", icon: Warehouse },
  { to: "/scanner", label: "Skaner", icon: ScanLine },
] as const;

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // Local session read keeps navigation instant; the database re-checks ownership on every call.
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) throw redirect({ to: "/" });
    if (user.app_metadata["must_change_password"] !== false) throw redirect({ to: "/change-password" });
    return { email: user.email ?? "" };
  },
  component: Layout,
});

function Layout() {
  const { email, queryClient } = Route.useRouteContext();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data: store } = useQuery(storeQuery());
  const { data: profile } = useQuery(ownerProfileQuery());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const unread = store?.metrics.unread ?? 0;
  const displayName = profile?.display_name || "Do‘kon egasi";
  const storeName = store?.settings.name || "STORE CONTROL";
  const compactTables = Boolean(profile?.preferences.compact_tables);
  const allNav = [...primaryNav, ...secondaryNav];
  const t = useT();
  const currentLabel = allNav.find((n) => n.to === pathname)?.label ?? "Boshqaruv paneli";

  const q = query.trim().toLowerCase();
  const matchedProducts = q && store ? store.products.filter((p) => !p.archived && [p.name, p.sku, p.barcode].some((v) => v.toLowerCase().includes(q))).slice(0, 5) : [];
  const matchedCustomers = q && store ? store.customers.filter((c) => [c.name, c.phone].some((v) => v.toLowerCase().includes(q))).slice(0, 4) : [];
  const matchedSales = q && store ? store.sales.filter((s) => s.receipt.toLowerCase().includes(q)).slice(0, 4) : [];

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/", replace: true });
  }

  return (
    <div className={`app-shell${compactTables ? " compact-tables" : ""}`}>
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`sidebar${open ? " open" : ""}`}>
        <Brand />
        <div className="store-switch">
          <span className="shop-icon"><Store size={15} /></span>
          <div className="min-w-0">
            <strong className="truncate">{storeName}</strong>
            <small>UZS · Toshkent</small>
          </div>
        </div>
        <div className="nav-label">{t("ASOSIY")}</div>
        <nav>
          {primaryNav.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="nav-item" activeProps={{ className: "nav-item active" }} onClick={() => setOpen(false)}>
              <Icon />{t(label)}
            </Link>
          ))}
          <div className="nav-divider" />
          <div className="nav-label">{t("BOSHQARUV")}</div>
          {secondaryNav.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="nav-item" activeProps={{ className: "nav-item active" }} onClick={() => setOpen(false)}>
              <Icon />{t(label)}
              {to === "/notifications" && unread > 0 && <span className="nav-badge">{unread}</span>}
            </Link>
          ))}
        </nav>
        <div className="owner">
          <span className="avatar">{displayName.slice(0, 1).toUpperCase()}</span>
          <div className="min-w-0">
            <strong className="truncate">{displayName}</strong>
            <small className="truncate block">{email}</small>
          </div>
          <Button variant="ghost" size="icon" aria-label="Chiqish" onClick={handleSignOut}>
            <LogOut />
          </Button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Button className="mobile-menu" variant="ghost" size="icon" aria-label="Menyu" onClick={() => setOpen(!open)}><Menu /></Button>
            <div className="breadcrumb">
              <span>{storeName}</span>
              <span>/</span>
              <span>{t(currentLabel)}</span>
            </div>
          </div>
          <div className="topbar-actions">
            <Button variant="outline" size="sm" className="global-search" onClick={() => setSearchOpen(true)}>
              <Search size={14} /> Tezkor qidiruv <span className="search-key">Ctrl+K</span>
            </Button>
            <Button variant="ghost" size="icon" className="icon-notification" aria-label="Bildirishnomalar" asChild>
              <Link to="/notifications">
                <Bell size={16} />
                {unread > 0 && <span className="notification-dot" />}
              </Link>
            </Button>
            <div className="connection"><span className="status-dot" />Ulangan</div>
          </div>
        </header>
        <Outlet />
      </div>
      <nav className="mobile-bottom" aria-label="Tezkor menyu">
        {mobileNav.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} activeProps={{ className: "active" }}>
            <Icon />{t(label)}
          </Link>
        ))}
      </nav>
      <Modal title="Tezkor qidiruv" open={searchOpen} onClose={() => { setSearchOpen(false); setQuery(""); }}>
        <div className="search-field max-w-none w-full mb-3">
          <Search />
          <input autoFocus aria-label="Tezkor qidiruv" placeholder="Mahsulot, chek raqami yoki mijoz nomi…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="search-results">
          {!q && <p className="form-note">Mahsulot nomi, shtrix kod, mijoz yoki chek raqamini kiriting.</p>}
          {q && !matchedProducts.length && !matchedCustomers.length && !matchedSales.length && (
            <p className="form-note">Hech narsa topilmadi.</p>
          )}
          {matchedProducts.map((p) => (
            <div key={p.id} className="search-result">
              <div><strong>{p.name}</strong><small>{p.sku} · {quantity(p.stock)} {p.unit.toLowerCase()}</small></div>
              <Button size="sm" variant="ghost" onClick={() => { setSearchOpen(false); setQuery(""); navigate({ to: "/products" }); }}>{money(p.selling_price)} so‘m</Button>
            </div>
          ))}
          {matchedSales.map((s) => (
            <div key={s.id} className="search-result">
              <div><strong className="mono">{s.receipt}</strong><small>{s.customer || "Oddiy mijoz"}</small></div>
              <Button size="sm" variant="ghost" onClick={() => { setSearchOpen(false); setQuery(""); navigate({ to: "/sales" }); }}>{money(s.total)} so‘m</Button>
            </div>
          ))}
          {matchedCustomers.map((c) => (
            <div key={c.id} className="search-result">
              <div><strong>{c.name}</strong><small>{c.phone || "Telefon ko‘rsatilmagan"}</small></div>
              <Button size="sm" variant="ghost" onClick={() => { setSearchOpen(false); setQuery(""); navigate({ to: "/debts" }); }}>{money(c.debt)} so‘m</Button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
