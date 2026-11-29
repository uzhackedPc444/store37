import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/store/auth";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Kirish — STORE CONTROL" }, { name: "description", content: "Do‘kon egasi uchun himoyalangan kirish." }] }),
  component: () => <AuthPage />,
});
