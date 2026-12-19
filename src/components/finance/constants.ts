export const accountTypes = [
  ["CHECKING", "Conta corrente"],
  ["SAVINGS", "Poupanca"],
  ["INVESTMENT", "Investimento"],
  ["CASH", "Dinheiro"]
];

export const assetTypes = [
  ["REAL_ESTATE", "Imovel"],
  ["VEHICLE", "Veiculo"],
  ["INVESTMENT", "Investimento"],
  ["BUSINESS", "Empresa"],
  ["OTHER", "Outro"]
];

export const debtStatuses = [
  ["ACTIVE", "Ativa"],
  ["PAID", "Paga"],
  ["RENEGOTIATING", "Renegociando"]
];

export const financingTypes = [
  ["PRICE", "Tabela Price"],
  ["SAC", "SAC"],
  ["SACRE", "Sacre"],
  ["BULLET", "Pagamento unico"],
  ["CUSTOM", "Personalizado"]
];

export const correctionIndices = [
  ["NONE", "Sem correcao"],
  ["IPCA", "IPCA"],
  ["IGPM", "IGP-M"],
  ["INCC", "INCC"],
  ["TR", "TR"],
  ["CDI", "CDI"],
  ["CUSTOM", "Outro"]
];

export const transactionTypes = [
  ["INCOME", "Receita"],
  ["EXPENSE", "Despesa"],
  ["TRANSFER", "Transferencia"]
];

export const recurrenceFrequencies = [
  ["WEEKLY", "Semanal"],
  ["MONTHLY", "Mensal"],
  ["QUARTERLY", "Trimestral"],
  ["YEARLY", "Anual"]
];

export function optionLabel(items: string[][], value?: string | null) {
  if (!value) return "-";
  return items.find(([item]) => item === value)?.[1] ?? value;
}
