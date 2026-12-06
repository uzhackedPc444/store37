import { createFileRoute } from "@tanstack/react-router";
import { DebtsPage } from "@/components/store/sales";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/debts")({
  head: () => pageHead("Qarz Daftari", "Mijoz qarzi, olingan mahsulotlar, to‘lovlar tarixi va qarzni yopish."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><DebtsPage /></div>,
});