import { createFileRoute } from "@tanstack/react-router";
import { SalesPage } from "@/components/store/sales";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/sales")({
  head: () => pageHead("Sotuvlar tarixi", "Barcha savdolar, cheklar va qaytarish operatsiyalari."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><SalesPage /></div>,
});