import type { ComponentProps } from "react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";

export function Field({ className, ...props }: ComponentProps<typeof Label>) {
  return <Label className={cn("grid items-start gap-2", className)} {...props} />;
}
