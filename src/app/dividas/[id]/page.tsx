import { notFound } from "next/navigation";
import { ReceiptText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { MetricCard, PageHeader, SectionCard } from "@/components/finance/common";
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
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader
        eyebrow="Extrato de divida"
        title={debt.description}
        description={`${debt.creditor} - ${debt.financingType ?? "Tipo nao informado"} - ${debt.status} - vencimento ${shortDate(debt.dueDate)}`}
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
                  <TableHead>Conta</TableHead>
                  <TableHead>Cartao</TableHead>
                  <TableHead>Parcela</TableHead>
                  <TableHead>Amortizacao</TableHead>
                  <TableHead>Juros</TableHead>
                  <TableHead>Seguros</TableHead>
                  <TableHead>Taxas</TableHead>
                  <TableHead>Correcao</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {debt.transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{shortDate(transaction.dueDate)}</TableCell>
                    <TableCell><strong>{transaction.description}</strong></TableCell>
                    <TableCell>{transaction.type}</TableCell>
                    <TableCell>{categoryLabel(transaction.category)}</TableCell>
                    <TableCell>{transaction.account?.name ?? "-"}</TableCell>
                    <TableCell>{transaction.creditCard?.name ?? "-"}</TableCell>
                    <TableCell>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TableCell>
                    <TableCell>{transaction.amortizationAmount ? currency(toNumber(transaction.amortizationAmount)) : "-"}</TableCell>
                    <TableCell>{transaction.interestAmount ? currency(toNumber(transaction.interestAmount)) : "-"}</TableCell>
                    <TableCell>{transaction.insuranceAmount ? currency(toNumber(transaction.insuranceAmount)) : "-"}</TableCell>
                    <TableCell>{transaction.feeAmount ? currency(toNumber(transaction.feeAmount)) : "-"}</TableCell>
                    <TableCell>{transaction.monetaryCorrectionAmount ? `${transaction.monetaryCorrectionIndex ?? "-"} ${currency(toNumber(transaction.monetaryCorrectionAmount))}` : "-"}</TableCell>
                    <TableCell className={transaction.type === "EXPENSE" ? "text-right font-semibold text-destructive tabular-nums" : "text-right font-semibold text-emerald-600 tabular-nums"}>{currency(toNumber(transaction.amount))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p>Nenhuma movimentacao encontrada.</p>
          )}
        </SectionCard>
      </section>
    </div>
  );
}
