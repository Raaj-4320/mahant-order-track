import { PrototypeSimplePage } from "@/components/prototype/PrototypeSimplePage";

export default function LoginPage() {
  return (
    <PrototypeSimplePage
      title="Login"
      heading="Login Screen"
      description="Authentication has been fully removed from this static prototype. This route remains only to preserve the visual app surface."
      actions={[{ label: "Login" }, { label: "Forgot Password" }]}
    />
  );
}
