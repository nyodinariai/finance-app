import { SelectInput } from "@/components/ui/input";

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
