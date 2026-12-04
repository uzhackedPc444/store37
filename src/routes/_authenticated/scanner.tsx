import { createFileRoute } from "@tanstack/react-router";
import { ScannerPage } from "@/components/store/scanner";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { ownerProfileQuery, storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/scanner")({
  head: () => pageHead("Skaner", "Kamera va shtrix/QR kod orqali mahsulotni tezkor aniqlash."),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(storeQuery()), context.queryClient.ensureQueryData(ownerProfileQuery())]);
  },
  pendingComponent: Loading,
  component: () => <div className="page"><ScannerPage /></div>,
});
