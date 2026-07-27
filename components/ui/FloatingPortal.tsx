"use client";

import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Props = {
  anchorRef: React.RefObject<HTMLElement | null>;
  open: boolean;
  width?: number;
  children: ReactNode;
};

export function FloatingPortal({ anchorRef, open, width = 260, children }: Props) {
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const nextRect = anchorRef.current?.getBoundingClientRect() || null;
      setRect(nextRect);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchorRef, open]);

  if (!open || !rect) return null;
  const maxLeft = Math.max(12, window.innerWidth - width - 12);
  const left = Math.min(Math.max(12, rect.left), maxLeft);
  const top = rect.bottom + 8;

  return createPortal(
    <div className="fixed z-[220]" style={{ top, left, width }}>
      {children}
    </div>,
    document.body,
  );
}
