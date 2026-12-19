"use client";

import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { brandsFor, findBrand, normalizeBrand, type BrandEntry } from "@/lib/brand-catalog";
import { BrandLogo } from "@/components/finance/brand-logo";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

type BrandPickerKind = "institution" | "issuer" | "creditor";

export function BrandPicker({
  name,
  kind,
  defaultValue,
  required = false,
  allowEmpty = false,
  emptyLabel = "Sem instituicao",
  customLabel = "Outra"
}: {
  name: string;
  kind: BrandPickerKind;
  defaultValue?: string | null;
  required?: boolean;
  allowEmpty?: boolean;
  emptyLabel?: string;
  customLabel?: string;
}) {
  const options = brandsFor(kind);
  const initialBrand = findBrand(defaultValue);
  const initialCustom = Boolean(defaultValue && !initialBrand);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<BrandEntry | null>(initialBrand);
  const [custom, setCustom] = useState(initialCustom);
  const [customValue, setCustomValue] = useState(initialCustom ? defaultValue ?? "" : "");

  const filtered = useMemo(() => {
    const needle = normalizeBrand(query);
    if (!needle) return options;
    return options.filter((item) => {
      const haystack = [item.name, ...item.aliases].map(normalizeBrand).join(" ");
      return haystack.includes(needle);
    });
  }, [options, query]);

  const value = custom ? customValue : selected?.name ?? "";
  const triggerLabel = custom
    ? customValue || customLabel
    : selected?.name ?? (allowEmpty ? emptyLabel : "Selecionar");

  function choose(brand: BrandEntry | null, nextCustom = false) {
    setSelected(brand);
    setCustom(nextCustom);
    if (!nextCustom) setCustomValue("");
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="grid gap-2">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        className="flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 text-left text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected && !custom ? <BrandLogo name={selected.name} size={22} /> : null}
          <span className={cn("truncate", !selected && !custom && "text-muted-foreground")}>{triggerLabel}</span>
        </span>
        <ChevronsUpDown size={14} className="shrink-0 text-muted-foreground" />
      </button>

      {open ? (
        <div className="grid gap-2 rounded-xl border bg-card p-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar"
            autoFocus
          />
          <div className="grid max-h-52 gap-1 overflow-y-auto">
            {allowEmpty ? (
              <PickerOption
                active={!selected && !custom}
                label={emptyLabel}
                onClick={() => choose(null)}
              />
            ) : null}
            {filtered.map((item) => (
              <PickerOption
                key={`${item.kind}-${item.id}`}
                active={selected?.id === item.id && selected.kind === item.kind && !custom}
                label={item.name}
                logo={item.name}
                onClick={() => choose(item)}
              />
            ))}
            <PickerOption
              active={custom}
              label={customLabel}
              onClick={() => choose(null, true)}
            />
            {!filtered.length ? <p className="px-2 py-3 text-sm text-muted-foreground">Nenhum resultado.</p> : null}
          </div>
        </div>
      ) : null}

      {custom ? (
        <Input
          value={customValue}
          onChange={(event) => setCustomValue(event.target.value)}
          placeholder={kind === "issuer" ? "Bandeira ou emissor" : "Nome"}
          required={required}
        />
      ) : null}
    </div>
  );
}

function PickerOption({
  active,
  label,
  logo,
  onClick
}: {
  active: boolean;
  label: string;
  logo?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-muted",
        active && "bg-muted"
      )}
      onClick={onClick}
    >
      <span className="flex min-w-0 items-center gap-2">
        {logo ? <BrandLogo name={logo} size={22} /> : <span className="size-[22px]" />}
        <span className="truncate">{label}</span>
      </span>
      {active ? <Check size={14} /> : null}
    </button>
  );
}
