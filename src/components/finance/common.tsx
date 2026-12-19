import Link from "next/link";
import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function PageHeader({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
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
        <CardDescription>{title}</CardDescription>
        <CardTitle className={cn("text-2xl", tone === "positive" && "text-emerald-600", tone === "negative" && "text-destructive")}>
          {value}
        </CardTitle>
        {icon ? (
          <CardAction>
            <Badge variant="secondary">{icon}</Badge>
          </CardAction>
        ) : null}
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

export function StatementLink({
  href,
  name,
  detail,
  value
}: {
  href: string;
  name: string;
  detail: string;
  value: string;
}) {
  return (
    <Link className="flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-accent" href={href}>
      <span className="min-w-0">
        <strong className="block truncate">{name}</strong>
        <small className="text-muted-foreground">{detail}</small>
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
    <form action={action} className="mt-3 flex">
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
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {aside ? <CardAction>{aside}</CardAction> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
