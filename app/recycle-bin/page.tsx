import { PrototypeSimplePage } from "@/components/prototype/PrototypeSimplePage";

export default function RecycleBinPage() {
  return (
    <PrototypeSimplePage
      title="Recycle Bin"
      description="Recycle Bin remains available as a visual route in the prototype. Restore, delete, and background cleanup actions are intentionally disabled."
      actions={[{ label: "Restore Selected" }, { label: "Delete Permanently" }]}
    />
  );
}
