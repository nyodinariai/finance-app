import Link from "next/link";
import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
    <header className="page-header">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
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
        <div>
          <CardDescription>{title}</CardDescription>
          <div className={tone === "positive" ? "metric-value money-positive" : tone === "negative" ? "metric-value money-negative" : "metric-value"}>
            {value}
          </div>
        </div>
        {icon ? <Badge>{icon}</Badge> : null}
      </CardHeader>
      <CardContent />
    </Card>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <Alert>
      <Info size={16} />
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
    <Link className="statement-link" href={href}>
      <span>
        <strong>{name}</strong>
        <small>{detail}</small>
      </span>
      <strong>{value}</strong>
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
    <form action={action} className="delete-form">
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
        <div>
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        {aside}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
