"use client";

import { useRef } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export function SelectInstallmentsCheckbox() {
  const checkboxRef = useRef<HTMLButtonElement>(null);

  return (
    <Checkbox
      ref={checkboxRef}
      aria-label="Selecionar todas as parcelas"
      onCheckedChange={(checked) => {
        const form = checkboxRef.current?.closest("form");
        if (!form) return;

        const nextChecked = checked === true;
        const checkboxes = form.querySelectorAll<HTMLInputElement>('input[name="transactionIds"]');
        checkboxes.forEach((checkbox) => {
          checkbox.checked = nextChecked;
        });
      }}
    />
  );
}
