import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/store/auth";
import { pageHead } from "@/lib/store/domain";
export const Route = createFileRoute("/")({
  head: () => pageHead("Kirish", "Do‘kon egasi uchun himoyalangan kirish."),
  component: () => <AuthPage />,
});
