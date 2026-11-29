import { createFileRoute } from "@tanstack/react-router";
import { POS } from "@/components/store/pos";
import { Loading } from "@/components/store/common";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/pos")({
  head: () => ({ meta: [{ title: "Savdo — STORE CONTROL" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><POS /></div>,
});
