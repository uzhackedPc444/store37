import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthPage } from "@/components/store/auth";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/change-password")({
  ssr: false,
  beforeLoad: async () => { const { data } = await supabase.auth.getSession(); if (!data.session) throw redirect({ to: "/" }); },
  head: () => ({ meta: [{ title: "Parolni yangilash — STORE CONTROL" }] }),
  component: () => <AuthPage change />,
});
