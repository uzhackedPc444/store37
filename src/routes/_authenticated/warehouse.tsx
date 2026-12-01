import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "@/components/store/products";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/warehouse")({
  head: () => pageHead("Ombor", "Zaxira qoldiqlari, kirim-chiqim harakatlari va ogohlantirishlar."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><ProductsPage inventory /></div>,
});
