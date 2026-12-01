import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "@/components/store/reports";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/reports")({
  head: () => pageHead("Hisobotlar va tahlil", "Kunlik muhrlangan hisobotlar, foyda va eksportlar."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><ReportsPage /></div>,
});