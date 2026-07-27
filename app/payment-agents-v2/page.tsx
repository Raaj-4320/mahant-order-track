import { PrototypeSimplePage } from "@/components/prototype/PrototypeSimplePage";

export default function PaymentAgentsV2Page() {
  return (
    <PrototypeSimplePage
      title="Payment Agents V2"
      description="The V2 payment-agent screen is preserved as a static prototype placeholder. No live settlement, ledger, or write behavior remains active."
      actions={[{ label: "Open Agent" }, { label: "Add Payment" }]}
    />
  );
}
