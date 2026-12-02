import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthPage } from "@/components/store/auth";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/store/domain";
export const Route = createFileRoute("/change-password")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/" });
    if (data.user.app_metadata["must_change_password"] === false) throw redirect({ to: "/dashboard" });
  },
  head: () => pageHead("Parolni yangilash", "Birinchi kirishda xavfsiz yangi parol belgilash."),
  component: () => <AuthPage change />,
});
