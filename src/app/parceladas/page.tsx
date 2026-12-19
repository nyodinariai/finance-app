import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { EmptyState, PageHeader, SectionCard } from "@/components/finance/common";
import { InstallmentPurchaseDialog } from "@/components/finance/forms";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";

export default async function InstallmentsPage() {
  const [cards, categories, purchases] = await Promise.all([
    prisma.creditCard.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ where: { type: "EXPENSE" }, orderBy: [{ group: "asc" }, { name: "asc" }] }),
    prisma.transaction.findMany({
      where: { installmentGroupId: { not: null }, creditCardId: { not: null } },
      include: { creditCard: true, category: true },
      orderBy: { dueDate: "desc" }
    })
  ]);

  const groups = new Map<string, typeof purchases>();
  for (const purchase of purchases) {
    const key = purchase.installmentGroupId ?? purchase.id;
    groups.set(key, [...(groups.get(key) ?? []), purchase]);
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Parceladas"
        title="Compra parcelada no cartao"
        description="Gere automaticamente as parcelas futuras no fluxo de caixa."
        action={<InstallmentPurchaseDialog cards={cards} categories={categories} />}
      />
      <SectionCard title="Compras parceladas" description="Cada grupo mostra o cartao, a quantidade de parcelas e o valor total.">
        <InstallmentPurchasesTable groups={Array.from(groups.values())} />
      </SectionCard>
    </div>
  );
}

function InstallmentPurchasesTable({
  groups
}: {
  groups: Array<Array<{
    id: string;
    description: string;
    amount: unknown;
    installmentNumber: number | null;
    totalInstallments: number | null;
    dueDate: Date;
    creditCard: { name: string } | null;
    category: { group: string; name: string } | null;
  }>>;
}) {
  if (!groups.length) return <EmptyState>Nenhuma compra parcelada cadastrada.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Compra</TableHead>
          <TableHead>Cartao</TableHead>
          <TableHead>Parcelas</TableHead>
          <TableHead>Primeiro vencimento</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {groups.map((installments) => {
          const first = [...installments].sort((a, b) => (a.installmentNumber ?? 0) - (b.installmentNumber ?? 0))[0];
          const total = installments.reduce((sum, item) => sum + toNumber(item.amount), 0);
          return (
            <TableRow key={first.id}>
              <TableCell>
                <strong className="font-medium">{first.description.replace(/\s+\(\d+\/\d+\)$/, "")}</strong>
                {first.category ? (
                  <small className="mt-0.5 block text-xs text-muted-foreground">
                    {first.category.group} &gt; {first.category.name}
                  </small>
                ) : null}
              </TableCell>
              <TableCell className="text-muted-foreground">{first.creditCard?.name ?? "-"}</TableCell>
              <TableCell>{first.totalInstallments ?? installments.length}</TableCell>
              <TableCell>{shortDate(first.dueDate)}</TableCell>
              <TableCell className="text-right font-medium tabular-nums">{currency(total)}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
