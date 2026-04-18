import Link from "next/link";
import type { ReactNode } from "react";
import { cn, formatStatus } from "@/lib/utils";
import type { EligibilityStatus } from "@/lib/types";

export function Button({
  children,
  href,
  onClick,
  variant = "primary",
  type = "button",
  disabled = false,
  className
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  const classes = cn(
    "inline-flex min-h-11 items-center justify-center rounded-[8px] px-4 py-2 text-sm font-semibold transition duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55",
    variant === "primary" && "bg-[#0C6B62] text-white shadow-[0_14px_28px_rgba(12,107,98,0.22)] hover:-translate-y-0.5 hover:bg-[#095A53]",
    variant === "secondary" && "border border-[#A7CEC8] bg-white/88 text-[#164C47] shadow-sm hover:-translate-y-0.5 hover:bg-[#F2FAF8]",
    variant === "ghost" && "text-[#164C47] hover:bg-[#EAF6F3]",
    variant === "danger" && "bg-[#B63D4A] text-white hover:bg-[#96313B]",
    className
  );

  if (href) {
    return (
      <Link className={classes} href={href}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} onClick={onClick} type={type} disabled={disabled}>
      {children}
    </button>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[8px] border border-[#D5E9E5] bg-white/94 p-5 shadow-[0_24px_70px_rgba(18,63,58,0.09)] backdrop-blur", className)}>
      {children}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow ? <p className="text-xs font-bold uppercase text-[#D0644E]">{eyebrow}</p> : null}
        <h1 className="mt-2 text-3xl font-bold text-[#102F2C] sm:text-4xl">{title}</h1>
        {description ? <p className="mt-3 text-base leading-7 text-[#526B68]">{description}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}

export function StatusBadge({ status }: { status: EligibilityStatus | string }) {
  const classes =
    status === "likely_eligible" || status === "complete" || status === "prepared" || status === "ready"
      ? "border-[#A8DCCB] bg-[#E8F8F1] text-[#126E49]"
      : status === "needs_more_information" || status === "awaiting_confirmation" || status === "in_progress"
        ? "border-[#F0D39B] bg-[#FFF7E8] text-[#8A5B10]"
        : "border-[#F0B6BE] bg-[#FFF0F2] text-[#9D2D3A]";

  return (
    <span className={cn("inline-flex rounded-[8px] border px-2.5 py-1 text-xs font-bold capitalize", classes)}>
      {formatStatus(status)}
    </span>
  );
}

export function Meter({ value, label }: { value: number; label?: string }) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold text-[#284D49]">{label ?? "Progress"}</span>
        <span className="font-bold text-[#126E66]">{safeValue}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-[8px] bg-[#DCEDEA]">
        <div className="h-full rounded-[8px] bg-[#126E66]" style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Panel className="text-center">
      <p className="text-lg font-bold text-[#102F2C]">{title}</p>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#526B68]">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </Panel>
  );
}
