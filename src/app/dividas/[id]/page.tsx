import { notFound } from "next/navigation";
import { ReceiptText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { EmptyState, MetricCard, Money, PageHeader, SectionCard, TypeBadge } from "@/components/finance/common";
import { BrandLogo } from "@/components/finance/brand-logo";
import { debtStatuses, financingTypes, optionLabel } from "@/components/finance/constants";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";

function categoryLabel(category: { group: string; name: string } | null) {
  if (!category) return "-";
  return `${category.group || "Geral"} > ${category.name}`;
}

export default async function DebtStatementPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const debt = await prisma.debt.findUnique({
    where: { id },
    include: {
      transactions: {
        include: { category: true, account: true, creditCard: true },
        orderBy: { dueDate: "desc" }
      }
    }
  });

  if (!debt) notFound();

  const paidOrMoved = debt.transactions.reduce((sum, transaction) => sum + toNumber(transaction.amount), 0);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Extrato de divida"
        title={debt.description}
        description={`${debt.creditor} - ${optionLabel(financingTypes, debt.financingType)} - ${optionLabel(debtStatuses, debt.status)} - vencimento ${shortDate(debt.dueDate)}`}
        leading={<BrandLogo name={debt.creditor} size={40} />}
        action={<Badge variant="secondary"><ReceiptText /> {currency(toNumber(debt.outstandingAmount))}</Badge>}
      />
      <section className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard title="Valor original" value={currency(toNumber(debt.originalAmount))} />
        <MetricCard title="Saldo devedor" value={currency(toNumber(debt.outstandingAmount))} tone="negative" />
        <MetricCard title="Lancamentos vinculados" value={currency(paidOrMoved)} tone={paidOrMoved > 0 ? "negative" : "positive"} />
      </section>
      <section className="min-w-0">
        <SectionCard title="Movimentacoes" description="Pagamentos, encargos ou ajustes vinculados a esta divida.">
          {debt.transactions.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Descricao</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Parcela</TableHead>
                  <TableHead>Encargos</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {debt.transactions.map((transaction) => {
                  const charges = [
                    transaction.amortizationAmount ? `Amort. ${currency(toNumber(transaction.amortizationAmount))}` : null,
                    transaction.interestAmount ? `Juros ${currency(toNumber(transaction.interestAmount))}` : null,
                    transaction.insuranceAmount ? `Seguros ${currency(toNumber(transaction.insuranceAmount))}` : null,
                    transaction.feeAmount ? `Taxas ${currency(toNumber(transaction.feeAmount))}` : null,
                    transaction.monetaryCorrectionAmount ? `Correcao ${currency(toNumber(transaction.monetaryCorrectionAmount))}` : null
                  ].filter(Boolean);

                  return (
                    <TableRow key={transaction.id}>
                      <TableCell>{shortDate(transaction.dueDate)}</TableCell>
                      <TableCell><strong className="font-medium">{transaction.description}</strong></TableCell>
                      <TableCell><TypeBadge type={transaction.type} /></TableCell>
                      <TableCell className="text-muted-foreground">{categoryLabel(transaction.category)}</TableCell>
                      <TableCell>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TableCell>
                      <TableCell className="max-w-64 whitespace-normal text-muted-foreground">
                        {charges.length ? charges.join(" · ") : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Money
                          tone={transaction.type === "EXPENSE" ? "negative" : "positive"}
                          value={currency(toNumber(transaction.amount))}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <EmptyState>Nenhuma movimentacao encontrada.</EmptyState>
          )}
        </SectionCard>
      </section>
    </div>
  );
}
