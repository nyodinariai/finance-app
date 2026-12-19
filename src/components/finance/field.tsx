import type { ComponentProps } from "react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";

export function Field({ className, ...props }: ComponentProps<typeof Label>) {
  return <Label className={cn("grid items-start gap-1.5 text-sm font-medium", className)} {...props} />;
}
