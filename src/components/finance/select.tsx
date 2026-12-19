import type { SelectHTMLAttributes } from "react";
import { cn } from "cn";

export function SelectInput({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function SelectField({
  name,
  items,
  includeBlank = false,
  defaultValue
}: {
  name: string;
  items: string[][];
  includeBlank?: boolean;
  defaultValue?: string | null;
}) {
  return (
    <SelectInput name={name} required={!includeBlank} defaultValue={defaultValue ?? ""}>
      {includeBlank ? <option value="">Sem vinculo</option> : null}
      {items.map(([value, label]) => (
        <option value={value} key={value}>
          {label}
        </option>
      ))}
    </SelectInput>
  );
}
