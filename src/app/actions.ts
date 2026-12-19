"use server";

import { revalidatePath } from "next/cache";
import {
  AccountType,
  AssetType,
  CategoryType,
  DebtStatus,
  RecurrenceFrequency,
  TransactionType
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

function required(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  if (!value) {
    throw new Error(`Campo obrigatorio: ${key}`);
  }
  return value;
}

function money(formData: FormData, key: string) {
  const value = Number(String(formData.get(key) ?? "0").replace(",", "."));
  if (Number.isNaN(value)) {
    throw new Error(`Valor invalido: ${key}`);
  }
  return value;
}

function optionalDate(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  return value ? new Date(`${value}T12:00:00`) : null;
}

function id(formData: FormData) {
  return required(formData, "id");
}

function optionalNumber(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  return value ? Number(value.replace(",", ".")) : null;
}

function optionalMoney(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  return value ? money(formData, key) : 0;
}

function refresh() {
  revalidatePath("/", "layout");
}

function signedAccountAmount(type: TransactionType, amount: unknown) {
  if (type === "INCOME") return Number(amount);
  if (type === "EXPENSE") return -Number(amount);
  return 0;
}

async function recalculateAccountBalance(accountId: string) {
  const account = await prisma.account.findUnique({
    where: { id: accountId },
    select: { openingBalance: true }
  });

  if (!account) return;

  const transactions = await prisma.transaction.findMany({
    where: { accountId, paidAt: { not: null } },
    select: { amount: true, type: true }
  });
  const movementBalance = transactions.reduce(
    (sum, transaction) => sum + signedAccountAmount(transaction.type, transaction.amount),
    0
  );

  await prisma.account.update({
    where: { id: accountId },
    data: {
      currentBalance: Number(account.openingBalance) + movementBalance
    }
  });
}

function addMonths(date: Date, months: number) {
  return new Date(date.getFullYear(), date.getMonth() + months, date.getDate(), 12);
}

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function annualToMonthlyRate(annualRate: unknown) {
  const rate = Number(annualRate ?? 0);
  if (!rate || Number.isNaN(rate)) return 0;
  return Math.pow(1 + rate / 100, 1 / 12) - 1;
}

function buildDebtInstallmentRows({
  debt,
  installments,
  manualAmortizationAmount,
  manualInterestAmount,
  insuranceAmount,
  feeAmount,
  monetaryCorrectionAmount,
  monetaryCorrectionIndex
}: {
  debt: { description: string; financingType: string | null; outstandingAmount: unknown; interestRate: unknown };
  installments: number;
  manualAmortizationAmount: number;
  manualInterestAmount: number;
  insuranceAmount: number;
  feeAmount: number;
  monetaryCorrectionAmount: number;
  monetaryCorrectionIndex: string;
}) {
  const financingType = debt.financingType ?? "CUSTOM";
  const principal = roundMoney(Number(debt.outstandingAmount));
  const monthlyRate = annualToMonthlyRate(debt.interestRate);
  let remainingBalance = principal;

  if (financingType === "CUSTOM") {
    const amount = roundMoney(manualAmortizationAmount + manualInterestAmount + insuranceAmount + feeAmount + monetaryCorrectionAmount);
    if (amount <= 0) {
      throw new Error("Informe amortizacao, juros, seguros, taxas ou correcao monetaria para parcelas personalizadas.");
    }

    return Array.from({ length: installments }, () => ({
      amount,
      amortizationAmount: manualAmortizationAmount,
      interestAmount: manualInterestAmount,
      insuranceAmount,
      feeAmount,
      monetaryCorrectionAmount,
      monetaryCorrectionIndex
    }));
  }

  if (principal <= 0) {
    throw new Error("O saldo devedor da divida deve ser maior que zero para calcular SAC ou Price.");
  }

  const priceBasePayment = monthlyRate
    ? principal * ((monthlyRate * Math.pow(1 + monthlyRate, installments)) / (Math.pow(1 + monthlyRate, installments) - 1))
    : principal / installments;
  const sacBaseAmortization = roundMoney(principal / installments);

  return Array.from({ length: installments }, (_, index) => {
    const isLast = index === installments - 1;
    const interestAmount = roundMoney(remainingBalance * monthlyRate);
    let amortizationAmount: number;

    if (financingType === "PRICE") {
      amortizationAmount = roundMoney(priceBasePayment - interestAmount);
    } else if (financingType === "BULLET") {
      amortizationAmount = isLast ? remainingBalance : 0;
    } else {
      amortizationAmount = isLast ? remainingBalance : sacBaseAmortization;
    }

    if (amortizationAmount > remainingBalance || isLast) {
      amortizationAmount = remainingBalance;
    }

    remainingBalance = roundMoney(remainingBalance - amortizationAmount);

    return {
      amount: roundMoney(amortizationAmount + interestAmount + insuranceAmount + feeAmount + monetaryCorrectionAmount),
      amortizationAmount,
      interestAmount,
      insuranceAmount,
      feeAmount,
      monetaryCorrectionAmount,
      monetaryCorrectionIndex
    };
  });
}

function nextRecurringDate(date: Date, frequency: RecurrenceFrequency) {
  if (frequency === "WEEKLY") {
    const next = new Date(date);
    next.setDate(next.getDate() + 7);
    return next;
  }

  if (frequency === "QUARTERLY") return addMonths(date, 3);
  if (frequency === "YEARLY") return addMonths(date, 12);
  return addMonths(date, 1);
}

function installmentAmounts(totalAmount: number, installments: number) {
  const totalCents = Math.round(totalAmount * 100);
  const baseCents = Math.floor(totalCents / installments);
  const remainder = totalCents % installments;

  return Array.from({ length: installments }, (_, index) => {
    const cents = baseCents + (index < remainder ? 1 : 0);
    return cents / 100;
  });
}

export async function createAccount(formData: FormData) {
  const openingBalance = money(formData, "openingBalance");
  const openingBalanceDate = optionalDate(formData, "openingBalanceDate") ?? new Date();

  await prisma.account.create({
    data: {
      name: required(formData, "name"),
      type: required(formData, "type") as AccountType,
      institution: String(formData.get("institution") ?? "").trim() || null,
      openingBalance,
      openingBalanceDate,
      currentBalance: openingBalance
    }
  });

  refresh();
}

export async function updateAccount(formData: FormData) {
  const accountId = id(formData);

  await prisma.account.update({
    where: { id: accountId },
    data: {
      name: required(formData, "name"),
      type: required(formData, "type") as AccountType,
      institution: String(formData.get("institution") ?? "").trim() || null,
      openingBalance: money(formData, "openingBalance"),
      openingBalanceDate: optionalDate(formData, "openingBalanceDate") ?? new Date()
    }
  });
  await recalculateAccountBalance(accountId);

  refresh();
}

export async function recalculateAccount(formData: FormData) {
  await recalculateAccountBalance(id(formData));
  refresh();
}

export async function deleteAccount(formData: FormData) {
  await prisma.account.delete({ where: { id: id(formData) } });
  refresh();
}

export async function createCreditCard(formData: FormData) {
  await prisma.creditCard.create({
    data: {
      name: required(formData, "name"),
      issuer: required(formData, "issuer"),
      limitAmount: money(formData, "limitAmount"),
      currentBalance: money(formData, "currentBalance"),
      closingDay: Number(required(formData, "closingDay")),
      dueDay: Number(required(formData, "dueDay"))
    }
  });

  refresh();
}

export async function updateCreditCard(formData: FormData) {
  await prisma.creditCard.update({
    where: { id: id(formData) },
    data: {
      name: required(formData, "name"),
      issuer: required(formData, "issuer"),
      limitAmount: money(formData, "limitAmount"),
      currentBalance: money(formData, "currentBalance"),
      closingDay: Number(required(formData, "closingDay")),
      dueDay: Number(required(formData, "dueDay"))
    }
  });

  refresh();
}

export async function deleteCreditCard(formData: FormData) {
  await prisma.creditCard.delete({ where: { id: id(formData) } });
  refresh();
}

export async function ensureCategoryGroups() {
  const categories = await prisma.category.findMany({
    select: { group: true, type: true }
  });

  for (const category of categories) {
    const name = category.group || "Geral";
    await prisma.categoryGroup.upsert({
      where: { name_type: { name, type: category.type } },
      create: { name, type: category.type },
      update: {}
    });
  }
}

async function categoryGroupFromForm(formData: FormData) {
  const group = await prisma.categoryGroup.findUnique({
    where: { id: required(formData, "groupId") }
  });

  if (!group) {
    throw new Error("Grupo nao encontrado.");
  }

  return group;
}

export async function createCategory(formData: FormData) {
  const group = await categoryGroupFromForm(formData);

  await prisma.category.create({
    data: {
      group: group.name,
      name: required(formData, "name"),
      type: group.type,
      color: required(formData, "color")
    }
  });

  refresh();
}

export async function updateCategory(formData: FormData) {
  const group = await categoryGroupFromForm(formData);

  await prisma.category.update({
    where: { id: id(formData) },
    data: {
      group: group.name,
      name: required(formData, "name"),
      type: group.type,
      color: required(formData, "color")
    }
  });

  refresh();
}

export async function deleteCategory(formData: FormData) {
  await prisma.category.delete({ where: { id: id(formData) } });
  refresh();
}

export async function createCategoryGroup(formData: FormData) {
  const name = required(formData, "name");
  const type = required(formData, "type") as CategoryType;

  await prisma.categoryGroup.upsert({
    where: { name_type: { name, type } },
    create: { name, type },
    update: { name, type }
  });

  refresh();
}

export async function updateCategoryGroup(formData: FormData) {
  const groupId = id(formData);
  const name = required(formData, "name");
  const type = required(formData, "type") as CategoryType;
  const current = await prisma.categoryGroup.findUnique({ where: { id: groupId } });

  if (!current) {
    throw new Error("Grupo nao encontrado.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.categoryGroup.update({
      where: { id: groupId },
      data: { name, type }
    });

    await tx.category.updateMany({
      where: {
        group: current.name,
        type: current.type
      },
      data: {
        group: name,
        type
      }
    });
  });

  refresh();
}

export async function deleteCategoryGroup(formData: FormData) {
  await prisma.categoryGroup.delete({ where: { id: id(formData) } });
  refresh();
}

export async function createTransaction(formData: FormData) {
  const paidAt = optionalDate(formData, "paidAt");
  const accountId = String(formData.get("accountId") ?? "") || null;
  const creditCardId = String(formData.get("creditCardId") ?? "") || null;
  const type = required(formData, "type") as TransactionType;
  const amount = money(formData, "amount");
  const dueDate = optionalDate(formData, "dueDate") ?? new Date();
  const competenceDate = optionalDate(formData, "competenceDate") ?? dueDate;
  const paid = Boolean(paidAt);

  await prisma.$transaction(async (tx) => {
    await tx.transaction.create({
      data: {
        description: required(formData, "description"),
        type,
        amount,
        amortizationAmount: optionalMoney(formData, "amortizationAmount") || null,
        interestAmount: optionalMoney(formData, "interestAmount") || null,
        insuranceAmount: optionalMoney(formData, "insuranceAmount") || null,
        feeAmount: optionalMoney(formData, "feeAmount") || null,
        monetaryCorrectionAmount: optionalMoney(formData, "monetaryCorrectionAmount") || null,
        monetaryCorrectionIndex: String(formData.get("monetaryCorrectionIndex") ?? "").trim() || null,
        dueDate,
        competenceDate,
        paidAt,
        notes: String(formData.get("notes") ?? "").trim() || null,
        accountId,
        categoryId: String(formData.get("categoryId") ?? "") || null,
        creditCardId,
        debtId: String(formData.get("debtId") ?? "") || null
      }
    });

    const accountDelta = signedAccountAmount(type, amount);
    if (paid && accountId && accountDelta !== 0) {
      await tx.account.update({
        where: { id: accountId },
        data: { currentBalance: { increment: accountDelta } }
      });
    }

    if (creditCardId && type === "EXPENSE") {
      await tx.creditCard.update({
        where: { id: creditCardId },
        data: { currentBalance: { increment: amount } }
      });
    }
  });

  refresh();
}

export async function createPayableReceivableTransaction(formData: FormData) {
  const description = required(formData, "description");
  const paidAt = optionalDate(formData, "paidAt");
  const firstDueDate = optionalDate(formData, "dueDate");
  const firstCompetenceDate = optionalDate(formData, "competenceDate") ?? firstDueDate;
  const accountId = String(formData.get("accountId") ?? "") || null;
  const creditCardId = String(formData.get("creditCardId") ?? "") || null;
  const debtId = String(formData.get("debtId") ?? "") || null;
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  const type = required(formData, "type") as TransactionType;
  const amount = money(formData, "amount");
  const installments = Number(String(formData.get("installments") ?? "1"));
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (type !== "EXPENSE" && type !== "INCOME") {
    throw new Error("Contas a pagar e receber aceitam apenas receitas ou despesas.");
  }

  if (!Number.isInteger(installments) || installments < 1 || installments > 120) {
    throw new Error("Quantidade de parcelas deve ficar entre 1 e 120.");
  }

  if (!firstDueDate) {
    throw new Error("Informe o vencimento da primeira parcela.");
  }

  const baseCompetenceDate = firstCompetenceDate ?? firstDueDate;
  const amounts = installmentAmounts(amount, installments);
  const amortizationAmounts = installmentAmounts(optionalMoney(formData, "amortizationAmount"), installments);
  const interestAmounts = installmentAmounts(optionalMoney(formData, "interestAmount"), installments);
  const insuranceAmounts = installmentAmounts(optionalMoney(formData, "insuranceAmount"), installments);
  const feeAmounts = installmentAmounts(optionalMoney(formData, "feeAmount"), installments);
  const monetaryCorrectionAmounts = installmentAmounts(optionalMoney(formData, "monetaryCorrectionAmount"), installments);
  const monetaryCorrectionIndex = String(formData.get("monetaryCorrectionIndex") ?? "").trim() || null;
  const groupId = installments > 1 ? crypto.randomUUID() : null;

  await prisma.$transaction(async (tx) => {
    await tx.transaction.createMany({
      data: amounts.map((installmentAmount, index) => ({
        description: installments > 1 ? `${description} (${index + 1}/${installments})` : description,
        type,
        amount: installmentAmount,
        amortizationAmount: amortizationAmounts[index] || null,
        interestAmount: interestAmounts[index] || null,
        insuranceAmount: insuranceAmounts[index] || null,
        feeAmount: feeAmounts[index] || null,
        monetaryCorrectionAmount: monetaryCorrectionAmounts[index] || null,
        monetaryCorrectionIndex,
        dueDate: addMonths(firstDueDate, index),
        competenceDate: addMonths(baseCompetenceDate, index),
        paidAt,
        notes,
        accountId,
        categoryId,
        creditCardId: type === "EXPENSE" ? creditCardId : null,
        debtId: type === "EXPENSE" ? debtId : null,
        installmentGroupId: groupId,
        installmentNumber: installments > 1 ? index + 1 : null,
        totalInstallments: installments > 1 ? installments : null
      }))
    });

    const accountDelta = signedAccountAmount(type, amount);
    if (paidAt && accountId && accountDelta !== 0) {
      await tx.account.update({
        where: { id: accountId },
        data: { currentBalance: { increment: accountDelta } }
      });
    }

    if (creditCardId && type === "EXPENSE") {
      await tx.creditCard.update({
        where: { id: creditCardId },
        data: { currentBalance: { increment: amount } }
      });
    }
  });

  refresh();
}

export async function updateTransaction(formData: FormData) {
  const transactionId = id(formData);
  const current = await prisma.transaction.findUnique({ where: { id: transactionId } });

  if (!current) {
    throw new Error("Lancamento nao encontrado.");
  }

  const nextCreditCardId = String(formData.get("creditCardId") ?? "") || null;
  const nextAccountId = String(formData.get("accountId") ?? "") || null;
  const nextAmount = money(formData, "amount");
  const nextType = required(formData, "type") as TransactionType;
  const nextPaidAt = optionalDate(formData, "paidAt");
  const nextDueDate = optionalDate(formData, "dueDate") ?? new Date();
  const nextCompetenceDate = optionalDate(formData, "competenceDate") ?? nextDueDate;

  await prisma.$transaction(async (tx) => {
    const previousAccountDelta = signedAccountAmount(current.type, current.amount);
    if (current.paidAt && current.accountId && previousAccountDelta !== 0) {
      await tx.account.update({
        where: { id: current.accountId },
        data: { currentBalance: { increment: -previousAccountDelta } }
      });
    }

    const nextAccountDelta = signedAccountAmount(nextType, nextAmount);
    if (nextPaidAt && nextAccountId && nextAccountDelta !== 0) {
      await tx.account.update({
        where: { id: nextAccountId },
        data: { currentBalance: { increment: nextAccountDelta } }
      });
    }

    if (current.creditCardId && current.type === "EXPENSE") {
      await tx.creditCard.update({
        where: { id: current.creditCardId },
        data: { currentBalance: { decrement: current.amount } }
      });
    }

    if (nextCreditCardId && nextType === "EXPENSE") {
      await tx.creditCard.update({
        where: { id: nextCreditCardId },
        data: { currentBalance: { increment: nextAmount } }
      });
    }

    await tx.transaction.update({
      where: { id: transactionId },
      data: {
        description: required(formData, "description"),
        type: nextType,
        amount: nextAmount,
        amortizationAmount: optionalMoney(formData, "amortizationAmount") || null,
        interestAmount: optionalMoney(formData, "interestAmount") || null,
        insuranceAmount: optionalMoney(formData, "insuranceAmount") || null,
        feeAmount: optionalMoney(formData, "feeAmount") || null,
        monetaryCorrectionAmount: optionalMoney(formData, "monetaryCorrectionAmount") || null,
        monetaryCorrectionIndex: String(formData.get("monetaryCorrectionIndex") ?? "").trim() || null,
        dueDate: nextDueDate,
        competenceDate: nextCompetenceDate,
        paidAt: nextPaidAt,
        notes: String(formData.get("notes") ?? "").trim() || null,
        accountId: nextAccountId,
        categoryId: String(formData.get("categoryId") ?? "") || null,
        creditCardId: nextCreditCardId,
        debtId: String(formData.get("debtId") ?? "") || null
      }
    });
  });

  refresh();
}

export async function deleteTransaction(formData: FormData) {
  const transactionId = id(formData);
  const current = await prisma.transaction.findUnique({ where: { id: transactionId } });

  if (!current) {
    refresh();
    return;
  }

  await prisma.$transaction(async (tx) => {
    const accountDelta = signedAccountAmount(current.type, current.amount);
    if (current.paidAt && current.accountId && accountDelta !== 0) {
      await tx.account.update({
        where: { id: current.accountId },
        data: { currentBalance: { increment: -accountDelta } }
      });
    }

    if (current.creditCardId && current.type === "EXPENSE") {
      await tx.creditCard.update({
        where: { id: current.creditCardId },
        data: { currentBalance: { decrement: current.amount } }
      });
    }

    await tx.transaction.delete({ where: { id: transactionId } });
  });

  refresh();
}

export async function deleteDebtInstallments(formData: FormData) {
  const debtId = required(formData, "debtId");
  const transactionIds = formData
    .getAll("transactionIds")
    .map((value) => String(value))
    .filter(Boolean);

  if (!transactionIds.length) {
    refresh();
    return;
  }

  const transactions = await prisma.transaction.findMany({
    where: {
      id: { in: transactionIds },
      debtId
    }
  });

  if (!transactions.length) {
    refresh();
    return;
  }

  await prisma.$transaction(async (tx) => {
    for (const transaction of transactions) {
      const accountDelta = signedAccountAmount(transaction.type, transaction.amount);
      if (transaction.paidAt && transaction.accountId && accountDelta !== 0) {
        await tx.account.update({
          where: { id: transaction.accountId },
          data: { currentBalance: { increment: -accountDelta } }
        });
      }

      if (transaction.creditCardId && transaction.type === "EXPENSE") {
        await tx.creditCard.update({
          where: { id: transaction.creditCardId },
          data: { currentBalance: { decrement: transaction.amount } }
        });
      }
    }

    await tx.transaction.deleteMany({
      where: {
        id: { in: transactions.map((transaction) => transaction.id) },
        debtId
      }
    });
  });

  refresh();
}

export async function createInstallmentPurchase(formData: FormData) {
  const description = required(formData, "description");
  const totalAmount = money(formData, "totalAmount");
  const installments = Number(required(formData, "installments"));
  const firstDueDate = optionalDate(formData, "firstDueDate");
  const firstCompetenceDate = optionalDate(formData, "firstCompetenceDate") ?? firstDueDate;
  const creditCardId = required(formData, "creditCardId");
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!Number.isInteger(installments) || installments < 2 || installments > 60) {
    throw new Error("Quantidade de parcelas deve ficar entre 2 e 60.");
  }

  if (!firstDueDate) {
    throw new Error("Informe o vencimento da primeira parcela.");
  }

  const baseCompetenceDate = firstCompetenceDate ?? firstDueDate;
  const groupId = crypto.randomUUID();
  const amounts = installmentAmounts(totalAmount, installments);

  await prisma.$transaction([
    prisma.transaction.createMany({
      data: amounts.map((amount, index) => ({
        description: `${description} (${index + 1}/${installments})`,
        type: "EXPENSE",
        amount,
        dueDate: addMonths(firstDueDate, index),
        competenceDate: addMonths(baseCompetenceDate, index),
        notes,
        creditCardId,
        categoryId,
        installmentGroupId: groupId,
        installmentNumber: index + 1,
        totalInstallments: installments
      }))
    }),
    prisma.creditCard.update({
      where: { id: creditCardId },
      data: {
        currentBalance: {
          increment: totalAmount
        }
      }
    })
  ]);

  refresh();
}

export async function createAsset(formData: FormData) {
  await prisma.asset.create({
    data: {
      name: required(formData, "name"),
      type: required(formData, "type") as AssetType,
      acquisitionValue: money(formData, "acquisitionValue"),
      currentValue: money(formData, "currentValue"),
      acquiredAt: optionalDate(formData, "acquiredAt"),
      notes: String(formData.get("notes") ?? "").trim() || null
    }
  });

  refresh();
}

export async function updateAsset(formData: FormData) {
  await prisma.asset.update({
    where: { id: id(formData) },
    data: {
      name: required(formData, "name"),
      type: required(formData, "type") as AssetType,
      acquisitionValue: money(formData, "acquisitionValue"),
      currentValue: money(formData, "currentValue"),
      acquiredAt: optionalDate(formData, "acquiredAt"),
      notes: String(formData.get("notes") ?? "").trim() || null
    }
  });

  refresh();
}

export async function deleteAsset(formData: FormData) {
  await prisma.asset.delete({ where: { id: id(formData) } });
  refresh();
}

export async function createDebt(formData: FormData) {
  const interestRateValue = String(formData.get("interestRate") ?? "").trim();

  await prisma.debt.create({
    data: {
      creditor: required(formData, "creditor"),
      description: required(formData, "description"),
      financingType: String(formData.get("financingType") ?? "").trim() || null,
      originalAmount: money(formData, "originalAmount"),
      outstandingAmount: money(formData, "outstandingAmount"),
      interestRate: interestRateValue ? Number(interestRateValue.replace(",", ".")) : null,
      dueDate: optionalDate(formData, "dueDate"),
      status: required(formData, "status") as DebtStatus
    }
  });

  refresh();
}

export async function updateDebt(formData: FormData) {
  await prisma.debt.update({
    where: { id: id(formData) },
    data: {
      creditor: required(formData, "creditor"),
      description: required(formData, "description"),
      financingType: String(formData.get("financingType") ?? "").trim() || null,
      originalAmount: money(formData, "originalAmount"),
      outstandingAmount: money(formData, "outstandingAmount"),
      interestRate: optionalNumber(formData, "interestRate"),
      dueDate: optionalDate(formData, "dueDate"),
      status: required(formData, "status") as DebtStatus
    }
  });

  refresh();
}

export async function deleteDebt(formData: FormData) {
  await prisma.debt.delete({ where: { id: id(formData) } });
  refresh();
}

export async function createDebtInstallments(formData: FormData) {
  const debtId = required(formData, "debtId");
  const debt = await prisma.debt.findUnique({ where: { id: debtId } });

  if (!debt) {
    throw new Error("Divida nao encontrada.");
  }

  const installments = Number(required(formData, "installments"));
  const firstDueDate = optionalDate(formData, "firstDueDate");
  const firstCompetenceDate = optionalDate(formData, "firstCompetenceDate") ?? firstDueDate;
  const manualAmortizationAmount = optionalMoney(formData, "amortizationAmount");
  const manualInterestAmount = optionalMoney(formData, "interestAmount");
  const insuranceAmount = optionalMoney(formData, "insuranceAmount");
  const feeAmount = optionalMoney(formData, "feeAmount");
  const monetaryCorrectionAmount = optionalMoney(formData, "monetaryCorrectionAmount");
  const monetaryCorrectionIndex = required(formData, "monetaryCorrectionIndex");
  const accountId = String(formData.get("accountId") ?? "") || null;
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!Number.isInteger(installments) || installments < 1 || installments > 420) {
    throw new Error("Quantidade de parcelas deve ficar entre 1 e 420.");
  }

  if (!firstDueDate) {
    throw new Error("Informe o vencimento da primeira parcela.");
  }

  const baseCompetenceDate = firstCompetenceDate ?? firstDueDate;
  const groupId = crypto.randomUUID();
  const installmentRows = buildDebtInstallmentRows({
    debt,
    installments,
    manualAmortizationAmount,
    manualInterestAmount,
    insuranceAmount,
    feeAmount,
    monetaryCorrectionAmount,
    monetaryCorrectionIndex
  });

  await prisma.$transaction(async (tx) => {
    const existingInstallment = await tx.transaction.findFirst({
      where: {
        debtId,
        installmentGroupId: { not: null }
      },
      select: { id: true }
    });

    if (existingInstallment) {
      throw new Error("Esta divida ja possui parcelas geradas. Exclua ou edite as parcelas existentes antes de gerar uma nova grade.");
    }

    await tx.transaction.createMany({
      data: installmentRows.map((row, index) => ({
        description: `${debt.description} (${index + 1}/${installments})`,
        type: "EXPENSE",
        amount: row.amount,
        amortizationAmount: row.amortizationAmount,
        interestAmount: row.interestAmount,
        insuranceAmount: row.insuranceAmount,
        feeAmount: row.feeAmount,
        monetaryCorrectionAmount: row.monetaryCorrectionAmount,
        monetaryCorrectionIndex: row.monetaryCorrectionIndex,
        dueDate: addMonths(firstDueDate, index),
        competenceDate: addMonths(baseCompetenceDate, index),
        notes,
        accountId,
        categoryId,
        debtId,
        installmentGroupId: groupId,
        installmentNumber: index + 1,
        totalInstallments: installments
      }))
    });
  });

  refresh();
}

export async function markTransactionPaid(formData: FormData) {
  const transactionId = id(formData);
  const paidAt = optionalDate(formData, "paidAt") ?? new Date();
  const current = await prisma.transaction.findUnique({ where: { id: transactionId } });

  if (!current || current.paidAt) {
    refresh();
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.transaction.update({
      where: { id: transactionId },
      data: { paidAt }
    });

    const accountDelta = signedAccountAmount(current.type, current.amount);
    if (current.accountId && accountDelta !== 0) {
      await tx.account.update({
        where: { id: current.accountId },
        data: { currentBalance: { increment: accountDelta } }
      });
    }
  });

  refresh();
}

export async function markTransactionOpen(formData: FormData) {
  const transactionId = id(formData);
  const current = await prisma.transaction.findUnique({ where: { id: transactionId } });

  if (!current || !current.paidAt) {
    refresh();
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.transaction.update({
      where: { id: transactionId },
      data: { paidAt: null }
    });

    const accountDelta = signedAccountAmount(current.type, current.amount);
    if (current.accountId && accountDelta !== 0) {
      await tx.account.update({
        where: { id: current.accountId },
        data: { currentBalance: { increment: -accountDelta } }
      });
    }
  });

  refresh();
}

export async function createRecurringEntry(formData: FormData) {
  await prisma.recurringEntry.create({
    data: {
      description: required(formData, "description"),
      type: required(formData, "type") as TransactionType,
      amount: money(formData, "amount"),
      frequency: required(formData, "frequency") as RecurrenceFrequency,
      nextDueDate: optionalDate(formData, "nextDueDate") ?? new Date(),
      active: String(formData.get("active") ?? "on") === "on",
      notes: String(formData.get("notes") ?? "").trim() || null,
      accountId: String(formData.get("accountId") ?? "") || null,
      categoryId: String(formData.get("categoryId") ?? "") || null,
      creditCardId: String(formData.get("creditCardId") ?? "") || null,
      debtId: String(formData.get("debtId") ?? "") || null
    }
  });

  refresh();
}

export async function updateRecurringEntry(formData: FormData) {
  await prisma.recurringEntry.update({
    where: { id: id(formData) },
    data: {
      description: required(formData, "description"),
      type: required(formData, "type") as TransactionType,
      amount: money(formData, "amount"),
      frequency: required(formData, "frequency") as RecurrenceFrequency,
      nextDueDate: optionalDate(formData, "nextDueDate") ?? new Date(),
      active: String(formData.get("active") ?? "") === "on",
      notes: String(formData.get("notes") ?? "").trim() || null,
      accountId: String(formData.get("accountId") ?? "") || null,
      categoryId: String(formData.get("categoryId") ?? "") || null,
      creditCardId: String(formData.get("creditCardId") ?? "") || null,
      debtId: String(formData.get("debtId") ?? "") || null
    }
  });

  refresh();
}

export async function deleteRecurringEntry(formData: FormData) {
  await prisma.recurringEntry.delete({ where: { id: id(formData) } });
  refresh();
}

export async function generateRecurringTransaction(formData: FormData) {
  const recurring = await prisma.recurringEntry.findUnique({ where: { id: id(formData) } });

  if (!recurring || !recurring.active) {
    refresh();
    return;
  }

  await prisma.$transaction([
    prisma.transaction.create({
      data: {
        description: recurring.description,
        type: recurring.type,
        amount: recurring.amount,
        dueDate: recurring.nextDueDate,
        competenceDate: recurring.nextDueDate,
        notes: recurring.notes,
        accountId: recurring.accountId,
        categoryId: recurring.categoryId,
        creditCardId: recurring.creditCardId,
        debtId: recurring.debtId
      }
    }),
    prisma.recurringEntry.update({
      where: { id: recurring.id },
      data: {
        nextDueDate: nextRecurringDate(recurring.nextDueDate, recurring.frequency)
      }
    })
  ]);

  refresh();
}
