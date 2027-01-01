import { cn } from "@lap/core";
import type { StatusInfo, StatusTone } from "@lap/core";

const toneClass: Record<StatusTone, string> = {
  pending: "bg-yellow/25 text-ink",
  changes: "bg-navy/10 text-navy",
  rejected: "bg-red-50 text-red-700",
  approved: "bg-green/10 text-green",
  published: "bg-green text-white",
};

export function StatusBadge({ status, className }: { status: StatusInfo; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-bold whitespace-nowrap",
        toneClass[status.tone],
        className,
      )}
    >
      {status.label}
    </span>
  );
}
