import { createFileRoute } from "@tanstack/react-router";
import { AuditPage } from "@/components/store/activity";
import { Loading } from "@/components/store/common";
import { pageHead } from "@/lib/store/domain";
import { storeQuery } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/audit")({
  head: () => pageHead("Audit jurnali", "Tizimda bajarilgan barcha operatsiyalarning tarixi."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery()),
  pendingComponent: Loading,
  component: () => <div className="page"><AuditPage /></div>,
});