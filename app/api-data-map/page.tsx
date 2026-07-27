import { PrototypeSimplePage } from "@/components/prototype/PrototypeSimplePage";

export default function ApiDataMapPage() {
  return (
    <PrototypeSimplePage
      title="API Data Map"
      description="API Data Map is preserved only as a static prototype screen. All live export and inspection logic have been removed from the active route."
      actions={[{ label: "Refresh Map" }, { label: "Export CSV" }]}
    />
  );
}
