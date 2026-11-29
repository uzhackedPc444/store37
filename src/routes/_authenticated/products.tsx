import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "@/components/store/products";
import { Loading } from "@/components/store/common";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/products")({
  head: () => ({ meta: [{ title: "Mahsulotlar — STORE CONTROL" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><ProductsPage /></div>,
});
