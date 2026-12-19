import { findBrand } from "@/lib/brand-catalog";
import { cn } from "cn";

function initials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase() || "?";
}

export function BrandLogo({
  name,
  size = 28,
  className
}: {
  name?: string | null;
  size?: number;
  className?: string;
}) {
  const brand = findBrand(name);
  const label = brand?.name ?? name ?? "";

  if (brand) {
    return (
      <span
        className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-white", className)}
        style={{ width: size, height: size }}
      >
        <img src={brand.logo} alt="" width={size} height={size} className="h-full w-full object-contain p-0.5" />
      </span>
    );
  }

  if (!label) return null;

  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-lg bg-muted text-[10px] font-medium text-muted-foreground", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {initials(label)}
    </span>
  );
}

export function BrandLabel({
  name,
  fallback = "-",
  size = 28
}: {
  name?: string | null;
  fallback?: string;
  size?: number;
}) {
  const label = name?.trim() || fallback;

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <BrandLogo name={name} size={size} />
      <span className="truncate">{label}</span>
    </span>
  );
}
