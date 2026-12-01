import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/components/store/activity";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => pageHead("Bildirishnomalar", "Kam qolgan va tugagan mahsulotlar bo‘yicha ogohlantirishlar."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><NotificationsPage /></div>,
});