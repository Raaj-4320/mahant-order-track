import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";
import { AppAuthShell } from "@/components/auth/AppAuthShell";

export const metadata: Metadata = {
  title: "TradeFlow Static Prototype",
  description: "Static UI prototype with no backend connectivity",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppAuthShell>{children}</AppAuthShell>
      </body>
    </html>
  );
}
