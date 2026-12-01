import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "@/components/store/products";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/products")({
  head: () => pageHead("Mahsulotlar", "Mahsulotlar katalogi, narxlar, shtrix kod va yorliqlar."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><ProductsPage /></div>,
});
