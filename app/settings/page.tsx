"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { useBusinessAccess } from "@/hooks/useBusinessAccess";

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout, sendResetPasswordEmail } = useBusinessAccess();
  const [busy, setBusy] = useState<"reset" | "logout" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const email = user?.email || "";

  const handleResetPassword = async () => {
    if (!email) {
      setError("No Firebase Auth email is available for this account.");
      return;
    }
    setBusy("reset");
    setError(null);
    setSuccess(null);
    try {
      await sendResetPasswordEmail(email);
      setSuccess("Password reset instructions have been sent to your email.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to send reset email.");
    } finally {
      setBusy(null);
    }
  };

  const handleLogout = async () => {
    setBusy("logout");
    setError(null);
    setSuccess(null);
    try {
      await logout();
      router.replace("/login");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to log out.");
      setBusy(null);
    }
  };

  return (
    <PageShell title="Settings">
      <div className="space-y-4 p-6">
        <div className="card max-w-xl space-y-4 p-5">
          <div>
            <h2 className="text-[18px] font-semibold">Account</h2>
            <p className="mt-1 text-sm text-fg-subtle">Manage the Firebase owner account that signs in to this ERP.</p>
          </div>

          <div className="rounded-xl border border-border bg-bg-subtle/40 px-4 py-3">
            <div className="text-xs font-semibold uppercase tracking-[0.04em] text-fg-subtle">Logged in as</div>
            <div className="mt-1 break-all text-[15px] font-medium text-fg">{email || "No email available"}</div>
          </div>

          {error ? <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
          {success ? <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</div> : null}

          <div className="flex flex-wrap gap-3">
            <Button variant="primary" disabled={busy !== null} onClick={() => void handleResetPassword()}>
              {busy === "reset" ? "Sending Reset..." : "Change Password / Reset Password"}
            </Button>
            <Button variant="secondary" disabled={busy !== null} onClick={() => void handleLogout()}>
              {busy === "logout" ? "Logging Out..." : "Logout"}
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
