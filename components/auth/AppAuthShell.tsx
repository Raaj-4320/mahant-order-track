"use client";

import { cloneElement, isValidElement, ReactNode, useEffect, useMemo, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DashboardVisibilityProvider } from "@/components/auth/DashboardVisibilityContext";
import { useBusinessAccess } from "@/hooks/useBusinessAccess";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Loader2, Lock, Mail } from "lucide-react";
import { getFirebaseConfigStatus } from "@/lib/firebase/client";

const SIDEBAR_COLLAPSED_STORAGE_KEY = "app:sidebar-collapsed";
const LOGIN_PATH = "/login";

const normalizeNextPath = (value: string | null, fallback = "/orders") => {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith(LOGIN_PATH)) return fallback;
  return value;
};

function AuthScreen({
  busy,
  forgotBusy,
  authError,
  membershipError,
  defaultEmail,
  onLogin,
  onResetPassword,
}: {
  busy: boolean;
  forgotBusy: boolean;
  authError: string | null;
  membershipError: string | null;
  defaultEmail: string;
  onLogin: (email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
}) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setEmail((current) => current || defaultEmail);
  }, [defaultEmail]);

  const submitLogin = async () => {
    setLocalError(null);
    setNotice(null);
    if (!email.trim()) {
      setLocalError("Enter your email address.");
      return;
    }
    if (!password) {
      setLocalError("Enter your password.");
      return;
    }
    try {
      await onLogin(email.trim(), password);
      setPassword("");
    } catch {
      // Hook state already contains the user-facing auth error.
    }
  };

  const submitReset = async () => {
    setLocalError(null);
    setNotice(null);
    if (!email.trim()) {
      setLocalError("Enter your email address.");
      return;
    }
    try {
      await onResetPassword(email.trim());
      setNotice("If that email is registered, password reset instructions have been sent.");
      setForgotMode(false);
    } catch {
      // Hook state already contains the user-facing auth error.
    }
  };

  const message = localError || authError || membershipError;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#f4efe7_0%,#f7f4ee_38%,#f3efe6_100%)] px-4 py-10">
      <div className="w-full max-w-md rounded-[28px] border border-border bg-bg-card/95 p-6 shadow-[0_24px_80px_rgba(30,20,10,0.12)] backdrop-blur">
        <div className="mb-6 space-y-2">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-brand-fg">
            <Lock size={18} />
          </div>
          <h1 className="text-[24px] font-semibold tracking-tight text-fg">Client Owner Login</h1>
          <p className="text-sm leading-6 text-fg-subtle">
            Sign in with the owner email and password for this private ERP. Public signup is disabled.
          </p>
        </div>

        <div className="space-y-4">
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            autoComplete="email"
            leadingIcon={<Mail size={15} />}
            disabled={busy || forgotBusy}
          />
          {!forgotMode ? (
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              leadingIcon={<Lock size={15} />}
              disabled={busy || forgotBusy}
              onKeyDown={(event) => {
                if (event.key === "Enter") void submitLogin();
              }}
            />
          ) : null}

          {message ? <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{message}</div> : null}
          {notice ? <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</div> : null}

          {!forgotMode ? (
            <Button variant="primary" className="w-full justify-center" disabled={busy || forgotBusy} onClick={() => void submitLogin()}>
              {busy ? "Logging In..." : "Login"}
            </Button>
          ) : (
            <Button variant="primary" className="w-full justify-center" disabled={busy || forgotBusy} onClick={() => void submitReset()}>
              {forgotBusy ? "Sending Reset..." : "Send Reset Email"}
            </Button>
          )}

          <button
            type="button"
            className="w-full text-sm font-medium text-brand transition-colors hover:text-brand/80"
            disabled={busy || forgotBusy}
            onClick={() => {
              setLocalError(null);
              setNotice(null);
              setForgotMode((current) => !current);
            }}
          >
            {forgotMode ? "Back to Login" : "Forgot Password"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FullScreenStatus({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="card flex items-center gap-3 px-5 py-4 text-sm text-fg-subtle">
        <Loader2 size={16} className="animate-spin" />
        <span>{label}</span>
      </div>
    </div>
  );
}

export function AppAuthShell({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dashboardVisible, setDashboardVisible] = useState(true);
  const [pendingDashboardHide, setPendingDashboardHide] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [forgotBusy, setForgotBusy] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const firebaseStatus = useMemo(() => getFirebaseConfigStatus(), []);
  const auth = useBusinessAccess();
  const authRequired = auth.authRequired && firebaseStatus.hasFirebaseConfig;
  const isLoginRoute = pathname === LOGIN_PATH;
  const nextPath = normalizeNextPath(searchParams.get("next"));
  const hasAccess = Boolean(auth.user && auth.member?.active);
  const authLoading = auth.authLoading || auth.registrationLoading || (Boolean(auth.user) && auth.memberLoading);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY);
    setSidebarCollapsed(stored === "true");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, sidebarCollapsed ? "true" : "false");
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (!authRequired || !hasAccess) return;
    const handleDashboardShortcut = (event: KeyboardEvent) => {
      if (!event.ctrlKey || !event.altKey || event.repeat) return;
      if (event.key.toLowerCase() !== "d") return;
      event.preventDefault();
      if (dashboardVisible && pathname.startsWith("/dashboard")) {
        setPendingDashboardHide(true);
        router.push("/orders");
        return;
      }
      setDashboardVisible((current) => !current);
    };
    window.addEventListener("keydown", handleDashboardShortcut);
    return () => {
      window.removeEventListener("keydown", handleDashboardShortcut);
    };
  }, [authRequired, dashboardVisible, hasAccess, pathname, router]);

  useEffect(() => {
    if (!pendingDashboardHide) return;
    if (pathname.startsWith("/dashboard")) return;
    setDashboardVisible(false);
    setPendingDashboardHide(false);
  }, [pathname, pendingDashboardHide]);

  useEffect(() => {
    if (!authRequired || authLoading) return;
    if (!hasAccess && !isLoginRoute) {
      router.replace(`${LOGIN_PATH}?next=${encodeURIComponent(pathname || "/orders")}`);
      return;
    }
    if (hasAccess && isLoginRoute) {
      router.replace(nextPath);
    }
  }, [authLoading, authRequired, hasAccess, isLoginRoute, nextPath, pathname, router]);

  const handleLogin = async (email: string, password: string) => {
    setLoginBusy(true);
    try {
      await auth.signIn(email, password);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    setForgotBusy(true);
    try {
      await auth.sendResetPasswordEmail(email);
    } finally {
      setForgotBusy(false);
    }
  };

  if (!authRequired) {
    return (
      <DashboardVisibilityProvider value={{ dashboardVisible, setDashboardVisible }}>
        <div className="flex h-screen w-screen overflow-hidden">
          <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((current) => !current)} showDashboard={dashboardVisible} />
          <div className="relative flex min-w-0 flex-1 flex-col bg-bg">
            {isValidElement(children)
              ? cloneElement(children, {
                  sidebarCollapsed,
                  onToggleSidebar: () => setSidebarCollapsed((current) => !current),
                } as Record<string, unknown>)
              : children}
          </div>
        </div>
      </DashboardVisibilityProvider>
    );
  }

  if (authLoading || (hasAccess && isLoginRoute)) {
    return <FullScreenStatus label="Checking your secure ERP session..." />;
  }

  if (!hasAccess) {
    return (
      <AuthScreen
        busy={loginBusy}
        forgotBusy={forgotBusy}
        authError={auth.error}
        membershipError={auth.memberError}
        defaultEmail={auth.user?.email || ""}
        onLogin={handleLogin}
        onResetPassword={handleResetPassword}
      />
    );
  }

  return (
    <DashboardVisibilityProvider value={{ dashboardVisible, setDashboardVisible }}>
      <div className="flex h-screen w-screen overflow-hidden">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((current) => !current)} showDashboard={dashboardVisible} />
        <div className="relative flex min-w-0 flex-1 flex-col bg-bg">
          {isValidElement(children)
            ? cloneElement(children, {
                sidebarCollapsed,
                onToggleSidebar: () => setSidebarCollapsed((current) => !current),
              } as Record<string, unknown>)
            : children}
        </div>
      </div>
    </DashboardVisibilityProvider>
  );
}
