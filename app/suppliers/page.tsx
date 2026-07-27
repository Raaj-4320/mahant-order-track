import { PrototypeSimplePage } from "@/components/prototype/PrototypeSimplePage";

export default function SuppliersPage() {
  return (
    <PrototypeSimplePage
      title="Suppliers"
      description="Suppliers remains as a static visual route only. Supplier services, ledger logic, and external data calls are removed from the active app."
      actions={[{ label: "Add Supplier" }, { label: "Export" }]}
    />
  );
}
