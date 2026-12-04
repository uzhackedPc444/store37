import { createFileRoute } from "@tanstack/react-router";
import { POS } from "@/components/store/pos";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { ownerProfileQuery, storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/pos")({
  head: () => pageHead("Savdo (POS)", "Skaner, savat, naqd/karta/qarz to‘lovlari va chek chop etish."),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(storeQuery()), context.queryClient.ensureQueryData(ownerProfileQuery())]);
  },
  pendingComponent: Loading,
  component: () => <div className="page"><POS /></div>,
});
