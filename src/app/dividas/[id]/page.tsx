import { notFound } from "next/navigation";
import { ReceiptText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { MetricCard, PageHeader, SectionCard } from "@/components/finance/common";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";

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
    <main className="main">
      <PageHeader
        eyebrow="Extrato de divida"
        title={debt.description}
        description={`${debt.creditor} - ${debt.financingType ?? "Tipo nao informado"} - ${debt.status} - vencimento ${shortDate(debt.dueDate)}`}
        action={<span className="badge"><ReceiptText size={15} /> {currency(toNumber(debt.outstandingAmount))}</span>}
      />
      <section className="grid grid-3">
        <MetricCard title="Valor original" value={currency(toNumber(debt.originalAmount))} />
        <MetricCard title="Saldo devedor" value={currency(toNumber(debt.outstandingAmount))} tone="negative" />
        <MetricCard title="Lancamentos vinculados" value={currency(paidOrMoved)} tone={paidOrMoved > 0 ? "negative" : "positive"} />
      </section>
      <section className="section">
        <SectionCard title="Movimentacoes" description="Pagamentos, encargos ou ajustes vinculados a esta divida.">
          {debt.transactions.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Data</TH>
                  <TH>Descricao</TH>
                  <TH>Tipo</TH>
                  <TH>Categoria</TH>
                  <TH>Conta</TH>
                  <TH>Cartao</TH>
                  <TH>Parcela</TH>
                  <TH>Amortizacao</TH>
                  <TH>Juros</TH>
                  <TH>Seguros</TH>
                  <TH>Taxas</TH>
                  <TH>Correcao</TH>
                  <TH>Valor</TH>
                </TR>
              </THead>
              <TBody>
                {debt.transactions.map((transaction) => (
                  <TR key={transaction.id}>
                    <TD>{shortDate(transaction.dueDate)}</TD>
                    <TD><strong>{transaction.description}</strong></TD>
                    <TD>{transaction.type}</TD>
                    <TD>{categoryLabel(transaction.category)}</TD>
                    <TD>{transaction.account?.name ?? "-"}</TD>
                    <TD>{transaction.creditCard?.name ?? "-"}</TD>
                    <TD>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TD>
                    <TD>{transaction.amortizationAmount ? currency(toNumber(transaction.amortizationAmount)) : "-"}</TD>
                    <TD>{transaction.interestAmount ? currency(toNumber(transaction.interestAmount)) : "-"}</TD>
                    <TD>{transaction.insuranceAmount ? currency(toNumber(transaction.insuranceAmount)) : "-"}</TD>
                    <TD>{transaction.feeAmount ? currency(toNumber(transaction.feeAmount)) : "-"}</TD>
                    <TD>{transaction.monetaryCorrectionAmount ? `${transaction.monetaryCorrectionIndex ?? "-"} ${currency(toNumber(transaction.monetaryCorrectionAmount))}` : "-"}</TD>
                    <TD className={transaction.type === "EXPENSE" ? "money-negative" : "money-positive"}>{currency(toNumber(transaction.amount))}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <p>Nenhuma movimentacao encontrada.</p>
          )}
        </SectionCard>
      </section>
    </main>
  );
}
