import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/store/dashboard";
import { Loading } from "@/components/store/common";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Boshqaruv paneli — STORE CONTROL" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><Dashboard /></div>,
});
