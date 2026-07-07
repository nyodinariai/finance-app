import type { Account, Asset, Debt, Transaction } from "@prisma/client";

export function toNumber(value: unknown) {
  return Number(value ?? 0);
}

export function currency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(value);
}

export function shortDate(value: Date | null | undefined) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(value);
}

export function dateInputValue(value: Date | null | undefined) {
  if (!value) return "";
  return value.toISOString().slice(0, 10);
}

export function monthBounds(reference = new Date()) {
  return {
    start: new Date(reference.getFullYear(), reference.getMonth(), 1),
    end: new Date(reference.getFullYear(), reference.getMonth() + 1, 0, 23, 59, 59)
  };
}

export function cashFlow(transactions: Transaction[]) {
  return transactions.reduce(
    (acc, transaction) => {
      const amount = toNumber(transaction.amount);
      if (transaction.type === "INCOME") acc.income += amount;
      if (transaction.type === "EXPENSE") acc.expenses += amount;
      return acc;
    },
    { income: 0, expenses: 0 }
  );
}

export function balanceSheet(accounts: Account[], assets: Asset[], debts: Debt[]) {
  const cash = accounts.reduce((sum, account) => sum + toNumber(account.currentBalance), 0);
  const assetsTotal = assets.reduce((sum, asset) => sum + toNumber(asset.currentValue), 0);
  const liabilities = debts.reduce((sum, debt) => sum + toNumber(debt.outstandingAmount), 0);
  const totalAssets = cash + assetsTotal;

  return {
    cash,
    assetsTotal,
    totalAssets,
    liabilities,
    equity: totalAssets - liabilities
  };
}
