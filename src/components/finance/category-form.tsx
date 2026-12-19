"use client";

import { useMemo, useState } from "react";
import type { Prisma } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/finance/field";
import { FormActions, FormGrid } from "@/components/finance/form-dialog";
import { SelectInput } from "@/components/finance/select";

type Category = Prisma.CategoryGetPayload<object>;
type CategoryGroup = Prisma.CategoryGroupGetPayload<object>;

function categoryTypeLabel(type: string) {
  return type === "INCOME" ? "Receita" : "Despesa";
}

export function CategoryForm({
  action,
  category,
  groups,
  lockedGroup
}: {
  action: (formData: FormData) => Promise<void>;
  category?: Category;
  groups: CategoryGroup[];
  lockedGroup?: CategoryGroup;
}) {
  const initialGroupId = lockedGroup?.id
    ?? groups.find((group) => group.name === category?.group && group.type === category?.type)?.id
    ?? groups[0]?.id
    ?? "";
  const [groupId, setGroupId] = useState(initialGroupId);
  const selectedGroup = useMemo(
    () => lockedGroup ?? groups.find((group) => group.id === groupId) ?? null,
    [groupId, groups, lockedGroup]
  );

  return (
    <form action={action}>
      <FormGrid>
        {category ? <input type="hidden" name="id" value={category.id} /> : null}
        {lockedGroup ? (
          <>
            <input type="hidden" name="groupId" value={lockedGroup.id} />
            <Field>
              Grupo
              <Input value={lockedGroup.name} readOnly />
            </Field>
          </>
        ) : (
          <Field>
            Grupo
            <SelectInput name="groupId" required value={groupId} onChange={(event) => setGroupId(event.target.value)}>
              {groups.map((group) => (
                <option value={group.id} key={group.id}>
                  {group.name} ({categoryTypeLabel(group.type)})
                </option>
              ))}
            </SelectInput>
          </Field>
        )}
        <Field>
          Nome da categoria
          <Input name="name" required placeholder="Ex.: Aluguel" defaultValue={category?.name ?? ""} />
        </Field>
        <Field>
          Tipo
          <Input value={selectedGroup ? categoryTypeLabel(selectedGroup.type) : ""} readOnly />
        </Field>
        <Field>
          Cor
          <Input className="h-9 p-1" name="color" type="color" required defaultValue={category?.color ?? "#0f766e"} />
        </Field>
        <p className="text-sm text-muted-foreground sm:col-span-2">
          O tipo da categoria e o mesmo do grupo.
        </p>
        <FormActions pending={!selectedGroup} submitLabel="Salvar categoria" />
      </FormGrid>
    </form>
  );
}
