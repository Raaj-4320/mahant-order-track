"use client";

import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.location.replace("/orders");
  }, []);

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="card w-full max-w-sm p-5 text-center">
        <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-border border-t-[var(--brand)]" />
        <div className="text-lg font-semibold">Opening Orders</div>
        <div className="mt-1 text-sm text-fg-subtle">Taking you to the latest app view...</div>
      </div>
    </div>
  );
}
