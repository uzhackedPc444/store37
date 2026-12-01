import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthPage } from "@/components/store/auth";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/store/domain";
export const Route = createFileRoute("/change-password")({
  ssr: false,
  beforeLoad: async () => { const { data } = await supabase.auth.getSession(); if (!data.session) throw redirect({ to: "/" }); },
  head: () => pageHead("Parolni yangilash", "Birinchi kirishda xavfsiz yangi parol belgilash."),
  component: () => <AuthPage change />,
});
