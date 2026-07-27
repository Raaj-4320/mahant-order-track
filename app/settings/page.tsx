import { PrototypeSimplePage } from "@/components/prototype/PrototypeSimplePage";

export default function SettingsPage() {
  return (
    <PrototypeSimplePage
      title="Settings"
      description="Settings is preserved as a static UI section only. All backend configuration, environment switching, and live integration controls have been retired from the prototype."
      actions={[{ label: "Save Settings" }, { label: "Reset" }]}
    />
  );
}
