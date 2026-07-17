import { PageShell } from "@/components/PageShell";
import { ApiDataMapClient } from "@/components/dev/ApiDataMapClient";

export default function ApiDataMapPage() {
  return (
    <PageShell title="API Data Map">
      <ApiDataMapClient />
    </PageShell>
  );
}
