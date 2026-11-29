import { createFileRoute } from "@tanstack/react-router";
import { ScannerPage } from "@/components/store/scanner";
import { Loading } from "@/components/store/common";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/scanner")({
  head: () => ({ meta: [{ title: "Skaner — STORE CONTROL" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><ScannerPage /></div>,
});
