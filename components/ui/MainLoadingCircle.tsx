"use client";

export function MainLoadingCircle() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center" aria-label="Loading">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-border border-t-fg" />
    </div>
  );
}
