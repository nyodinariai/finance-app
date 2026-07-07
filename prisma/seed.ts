import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.transaction.deleteMany();
  await prisma.category.deleteMany();
  await prisma.creditCard.deleteMany();
  await prisma.account.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.debt.deleteMany();

  const [salary, freelance, housing, food, transport, health, leisure] = await Promise.all([
    prisma.category.create({ data: { group: "Trabalho", name: "Salario", type: "INCOME", color: "#0f9f6e" } }),
    prisma.category.create({ data: { group: "Trabalho", name: "Freelas", type: "INCOME", color: "#2563eb" } }),
    prisma.category.create({ data: { group: "Moradia", name: "Aluguel", type: "EXPENSE", color: "#dc2626" } }),
    prisma.category.create({ data: { group: "Alimentacao", name: "Mercado", type: "EXPENSE", color: "#ea580c" } }),
    prisma.category.create({ data: { group: "Transporte", name: "Combustivel e apps", type: "EXPENSE", color: "#7c3aed" } }),
    prisma.category.create({ data: { group: "Saude", name: "Plano de saude", type: "EXPENSE", color: "#0891b2" } }),
    prisma.category.create({ data: { group: "Lazer", name: "Restaurantes", type: "EXPENSE", color: "#be123c" } })
  ]);

  const conta = await prisma.account.create({
    data: {
      name: "Conta Principal",
      type: "CHECKING",
      institution: "Banco Exemplo",
      openingBalance: 8500,
      openingBalanceDate: new Date("2026-07-01"),
      currentBalance: 8500
    }
  });

  await prisma.creditCard.create({
    data: {
      name: "Cartao Black",
      issuer: "Visa",
      limitAmount: 18000,
      closingDay: 20,
      dueDay: 28,
      currentBalance: 2480
    }
  });

  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);

  await prisma.transaction.createMany({
    data: [
      { description: "Salario mensal", type: "INCOME", amount: 12500, dueDate: start, competenceDate: start, paidAt: start, accountId: conta.id, categoryId: salary.id },
      { description: "Projeto avulso", type: "INCOME", amount: 2300, dueDate: new Date(now.getFullYear(), now.getMonth(), 8), competenceDate: new Date(now.getFullYear(), now.getMonth(), 8), paidAt: new Date(now.getFullYear(), now.getMonth(), 8), accountId: conta.id, categoryId: freelance.id },
      { description: "Aluguel", type: "EXPENSE", amount: 3200, dueDate: new Date(now.getFullYear(), now.getMonth(), 5), competenceDate: new Date(now.getFullYear(), now.getMonth(), 5), paidAt: new Date(now.getFullYear(), now.getMonth(), 5), accountId: conta.id, categoryId: housing.id },
      { description: "Mercado", type: "EXPENSE", amount: 1280, dueDate: new Date(now.getFullYear(), now.getMonth(), 10), competenceDate: new Date(now.getFullYear(), now.getMonth(), 10), paidAt: new Date(now.getFullYear(), now.getMonth(), 10), accountId: conta.id, categoryId: food.id },
      { description: "Combustivel e apps", type: "EXPENSE", amount: 620, dueDate: new Date(now.getFullYear(), now.getMonth(), 14), competenceDate: new Date(now.getFullYear(), now.getMonth(), 14), accountId: conta.id, categoryId: transport.id },
      { description: "Plano de saude", type: "EXPENSE", amount: 890, dueDate: new Date(now.getFullYear(), now.getMonth(), 16), competenceDate: new Date(now.getFullYear(), now.getMonth(), 16), accountId: conta.id, categoryId: health.id },
      { description: "Restaurantes", type: "EXPENSE", amount: 740, dueDate: new Date(now.getFullYear(), now.getMonth(), 22), competenceDate: new Date(now.getFullYear(), now.getMonth(), 22), accountId: conta.id, categoryId: leisure.id }
    ]
  });

  await prisma.account.update({
    where: { id: conta.id },
    data: {
      currentBalance: 16570
    }
  });

  await prisma.asset.createMany({
    data: [
      { name: "Apartamento", type: "REAL_ESTATE", acquisitionValue: 420000, currentValue: 520000, acquiredAt: new Date("2021-03-15") },
      { name: "Carteira de investimentos", type: "INVESTMENT", acquisitionValue: 78000, currentValue: 94500 },
      { name: "Automovel", type: "VEHICLE", acquisitionValue: 72000, currentValue: 61000 }
    ]
  });

  await prisma.debt.createMany({
    data: [
      { creditor: "Banco Exemplo", description: "Financiamento imobiliario", financingType: "SAC", originalAmount: 280000, outstandingAmount: 231500, interestRate: 8.9, dueDate: new Date("2046-03-15"), status: "ACTIVE" },
      { creditor: "Cartao Black", description: "Fatura em aberto", financingType: "CUSTOM", originalAmount: 2480, outstandingAmount: 2480, interestRate: 12.5, dueDate: new Date(now.getFullYear(), now.getMonth(), 28), status: "ACTIVE" }
    ]
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
