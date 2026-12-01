import { createFileRoute } from "@tanstack/react-router";
import { FinancePage } from "@/components/store/finance";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/finance")({
  head: () => pageHead("Moliya va kassa", "Naqd va karta qoldiqlari, xarajatlar va pul oqimlari."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><FinancePage /></div>,
});