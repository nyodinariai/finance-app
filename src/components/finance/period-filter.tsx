import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SelectInput } from "@/components/finance/select";

const months = [
  ["1", "Janeiro"],
  ["2", "Fevereiro"],
  ["3", "Marco"],
  ["4", "Abril"],
  ["5", "Maio"],
  ["6", "Junho"],
  ["7", "Julho"],
  ["8", "Agosto"],
  ["9", "Setembro"],
  ["10", "Outubro"],
  ["11", "Novembro"],
  ["12", "Dezembro"]
];

export function PeriodFilter({
  action,
  selectedMonth,
  selectedYear
}: {
  action: string;
  selectedMonth?: number | null;
  selectedYear?: number | null;
}) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, index) => currentYear - 5 + index);

  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label className="grid gap-2 text-sm font-medium">
        <span>Ano</span>
        <SelectInput name="year" defaultValue={selectedYear ? String(selectedYear) : ""}>
          <option value="">Todos</option>
          {years.map((year) => (
            <option key={year} value={year}>{year}</option>
          ))}
        </SelectInput>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        <span>Mes</span>
        <SelectInput name="month" defaultValue={selectedMonth ? String(selectedMonth) : ""}>
          <option value="">Todos</option>
          {months.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </SelectInput>
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Filtrar</Button>
        <Button asChild type="button" variant="outline">
          <Link href={action}>Limpar</Link>
        </Button>
      </div>
    </form>
  );
}

