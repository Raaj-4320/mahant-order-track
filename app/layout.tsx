import "./globals.css";
import type { Metadata } from "next";
import { ReactNode, Suspense } from "react";
import { AppAuthShell } from "@/components/auth/AppAuthShell";
import { ThemeProvider } from "@/components/ThemeProvider";
import { StoreProvider } from "@/lib/store";
import { Toasts } from "@/components/ui/Toasts";
import { DebugAppLoaded } from "@/components/DebugAppLoaded";
import { AppUpdateNotifier } from "@/components/app/AppUpdateNotifier";
import { getCurrentAppUpdateManifest } from "@/lib/appUpdateManifest";

export const metadata: Metadata = {
  title: "TradeFlow - Order Booking",
  description: "TradeFlow order booking dashboard",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const initialUpdateManifest = getCurrentAppUpdateManifest();

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <StoreProvider>
            <DebugAppLoaded />
            <Suspense fallback={null}>
              <AppAuthShell>{children}</AppAuthShell>
            </Suspense>
            <Toasts />
            <AppUpdateNotifier initialManifest={initialUpdateManifest} />
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
