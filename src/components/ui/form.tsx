import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import { Label } from "./label";

export function Field({ className, ...props }: ComponentPropsWithoutRef<typeof Label>) {
  return <Label className={cn("field", className)} {...props} />;
}
