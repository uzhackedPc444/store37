import { createFileRoute, redirect, Outlet, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { LayoutDashboard, ShoppingCart, Package, Warehouse, ScanLine, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/store/brand";
import { supabase } from "@/integrations/supabase/client";
const nav = [
  { to: "/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
  { to: "/pos", label: "Savdo", icon: ShoppingCart },
  { to: "/products", label: "Mahsulotlar", icon: Package },
  { to: "/warehouse", label: "Ombor", icon: Warehouse },
  { to: "/scanner", label: "Skaner", icon: ScanLine },
] as const;
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) throw redirect({ to: "/" });
    if (user.app_metadata["must_change_password"] !== false) throw redirect({ to: "/change-password" });
    return { email: user.email ?? "" };
  },
  component: Layout,
});
function Layout() {
  const { email } = Route.useRouteContext(); const navigate = useNavigate(); const [open, setOpen] = useState(false);
  return <div className="app-shell">
    <aside className={`sidebar${open ? " open" : ""}`}><Brand /><div className="nav-label">MENYU</div><nav>{nav.map(({ to, label, icon: Icon }) => <Link key={to} to={to} className="nav-item" activeProps={{ className: "nav-item active" }} onClick={() => setOpen(false)}><Icon />{label}</Link>)}</nav>
      <div className="owner"><span className="avatar">{email.slice(0, 1).toUpperCase()}</span><div className="min-w-0"><strong className="truncate">Do‘kon egasi</strong><small className="truncate block">{email}</small></div><Button variant="ghost" size="icon" aria-label="Chiqish" onClick={async () => { await supabase.auth.signOut(); await navigate({ to: "/" }); }}><LogOut /></Button></div></aside>
    <div className="workspace"><header className="topbar"><Button className="mobile-menu" variant="ghost" size="icon" aria-label="Menyu" onClick={() => setOpen(!open)}><Menu /></Button><div className="connection"><span className="status-dot" />Ulangan</div></header><Outlet /></div>
  </div>;
}
