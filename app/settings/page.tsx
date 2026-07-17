"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/hooks/useAuthUser";

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout, sendResetPasswordEmail } = useAuthUser();
  const [busy, setBusy] = useState<"reset" | "logout" | "snapshot" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const email = user?.email || "";
  const canDownloadSnapshot = Boolean(user);

  const readFilename = (header: string | null) => {
    const match = header?.match(/filename="([^"]+)"/i);
    return match?.[1] || `firestore-full-snapshot-${new Date().toISOString().slice(0, 16).replace("T", "-").replace(":", "-")}.json`;
  };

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

  const handleDownloadSnapshot = async () => {
    if (!user) {
      setError("You must be signed in to export a snapshot.");
      return;
    }

    setBusy("snapshot");
    setError(null);
    setSuccess(null);

    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/admin/firestore-snapshot", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        let message = "Unable to export Firestore snapshot.";
        try {
          const payload = (await response.json()) as { error?: string };
          if (payload.error) message = payload.error;
        } catch {
          // Fall back to the default message.
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = readFilename(response.headers.get("content-disposition"));
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      setSuccess("Full Firestore snapshot downloaded successfully.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to export Firestore snapshot.");
    } finally {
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

        {canDownloadSnapshot ? (
          <div className="card max-w-xl space-y-4 p-5">
            <div>
              <h2 className="text-[18px] font-semibold">Admin Tools</h2>
              <p className="mt-1 text-sm text-fg-subtle">
                Download a read-only full Firestore JSON snapshot for the currently configured Firebase project.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" disabled={busy !== null} onClick={() => void handleDownloadSnapshot()}>
                {busy === "snapshot" ? "Exporting Snapshot..." : "Download Full Database Snapshot"}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </PageShell>
  );
}
