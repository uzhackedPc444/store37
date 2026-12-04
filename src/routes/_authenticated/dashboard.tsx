import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/store/dashboard";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { ownerProfileQuery, storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageHead("Boshqaruv paneli", "Do‘konning kunlik savdo, foyda va ombor ko‘rsatkichlari."),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(storeQuery()), context.queryClient.ensureQueryData(ownerProfileQuery())]);
  },
  pendingComponent: Loading,
  component: () => <div className="page"><Dashboard /></div>,
});
