"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReadMore({
  title,
  children,
  closedLabel = "Read more",
  openLabel = "Show less",
  className,
}: {
  title?: ReactNode;
  children: ReactNode;
  closedLabel?: string;
  openLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  const trigger = (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-expanded={open}
      className="inline-flex shrink-0 items-center gap-1.5 font-body text-sm font-medium text-pine transition-colors hover:text-pine/80"
    >
      {open ? openLabel : closedLabel}
      <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", open && "rotate-180")} />
    </button>
  );

  return (
    <div className={className}>
      {title ? (
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          {title}
          {trigger}
        </div>
      ) : (
        <div className="mb-4">{trigger}</div>
      )}

      <div
        className="grid transition-[grid-template-rows] duration-500 ease-in-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  );
}
