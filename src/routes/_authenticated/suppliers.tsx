import { createFileRoute } from "@tanstack/react-router";
import { SuppliersPage } from "@/components/store/suppliers";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/suppliers")({
  head: () => pageHead("Ta’minotchilar va xaridlar", "Ta’minotchilar, tovar kirimi va to‘lovlar hisobi."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><SuppliersPage /></div>,
});