import Link from "next/link";
import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { optionLabel, transactionTypes } from "@/components/finance/constants";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  leading
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  leading?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-start gap-3">
        {leading}
        <div className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{eyebrow}</p>
          <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
          {description ? <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p> : null}
        </div>
      </div>
      {action}
    </header>
  );
}

export function MetricCard({
  title,
  value,
  icon,
  tone
}: {
  title: string;
  value: string;
  icon?: ReactNode;
  tone?: "positive" | "negative";
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription className="flex items-center gap-2 text-xs uppercase tracking-[0.14em]">
          {icon}
          {title}
        </CardDescription>
        <CardTitle className={cn("pt-1 text-2xl font-medium tabular-nums", tone === "positive" && "text-emerald-700", tone === "negative" && "text-destructive")}>
          {value}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <Alert>
      <Info />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export function TypeBadge({ type }: { type: string }) {
  const label = optionLabel(transactionTypes, type);
  const tone = type === "INCOME"
    ? "bg-emerald-50 text-emerald-700"
    : type === "EXPENSE"
      ? "bg-red-50 text-destructive"
      : "bg-muted text-muted-foreground";

  return <Badge className={tone} variant="secondary">{label}</Badge>;
}

export function Money({
  value,
  tone
}: {
  value: string;
  tone?: "positive" | "negative";
}) {
  return (
    <span className={cn("font-medium tabular-nums", tone === "positive" && "text-emerald-700", tone === "negative" && "text-destructive")}>
      {value}
    </span>
  );
}

export const stickyActionHead = "sticky right-0 bg-muted/40 text-right";
export const stickyActionCell = "sticky right-0 bg-card text-right group-hover:bg-muted/50";

export function StatusBadge({
  children,
  tone = "neutral"
}: {
  children: ReactNode;
  tone?: "neutral" | "positive" | "warning";
}) {
  const className = tone === "positive"
    ? "bg-emerald-50 text-emerald-700"
    : tone === "warning"
      ? "bg-amber-50 text-amber-800"
      : "bg-muted text-muted-foreground";

  return <Badge className={className} variant="secondary">{children}</Badge>;
}

export function StatementLink({
  href,
  name,
  detail,
  value,
  logo
}: {
  href: string;
  name: string;
  detail: string;
  value: string;
  logo?: ReactNode;
}) {
  return (
    <Link className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-muted" href={href}>
      <span className="flex min-w-0 items-center gap-3">
        {logo}
        <span className="min-w-0">
          <strong className="block truncate">{name}</strong>
          <small className="text-muted-foreground">{detail}</small>
        </span>
      </span>
      <strong className="shrink-0 tabular-nums">{value}</strong>
    </Link>
  );
}

export function DeleteForm({
  action,
  id,
  label
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label: string;
}) {
  return (
    <form action={action} className="flex">
      <input type="hidden" name="id" value={id} />
      <Button variant="destructive" size="sm" type="submit">{label}</Button>
    </form>
  );
}

export function SectionCard({
  title,
  description,
  children,
  aside
}: {
  title: string;
  description?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {aside ? <CardAction>{aside}</CardAction> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
