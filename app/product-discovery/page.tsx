import { PrototypeSimplePage } from "@/components/prototype/PrototypeSimplePage";

export default function ProductDiscoveryPage() {
  return (
    <PrototypeSimplePage
      title="Product Discovery"
      description="Product Discovery is retained as a UI placeholder in the static prototype. Catalog lookups, discovery pipelines, and backend-backed search have been removed."
      actions={[{ label: "Discover Products" }, { label: "Export" }]}
    />
  );
}
