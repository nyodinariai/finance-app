"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CloseDetailsButton({ children = "Cancelar" }: { children?: ReactNode }) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={(event) => {
        const details = event.currentTarget.closest("details");
        if (details) details.open = false;
      }}
    >
      <X size={16} />
      {children}
    </Button>
  );
}
