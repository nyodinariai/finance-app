import type { Prisma } from "@prisma/client";
import { Fragment } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { dateInputValue, currency, shortDate, toNumber } from "@/lib/finance";
import {
  createAccount,
  createAsset,
  createCategory,
  createCategoryGroup,
  createCreditCard,
  createDebt,
  createDebtInstallments,
  createInstallmentPurchase,
  createPayableReceivableTransaction,
  createRecurringEntry,
  createTransaction,
  deleteAccount,
  deleteAsset,
  deleteCategory,
  deleteCategoryGroup,
  deleteCreditCard,
  deleteDebt,
  deleteDebtInstallments,
  deleteRecurringEntry,
  deleteTransaction,
  generateRecurringTransaction,
  markTransactionOpen,
  markTransactionPaid,
  recalculateAccount,
  updateAccount,
  updateAsset,
  updateCategory,
  updateCategoryGroup,
  updateCreditCard,
  updateDebt,
  updateRecurringEntry,
  updateTransaction
} from "@/app/actions";
import { DeleteForm, EmptyState } from "./common";
import { SelectInstallmentsCheckbox } from "./installment-selection";
import { accountTypes, assetTypes, correctionIndices, debtStatuses, financingTypes, recurrenceFrequencies, transactionTypes } from "./constants";
import { SelectField } from "./select";

type Account = Prisma.AccountGetPayload<object>;
type CreditCard = Prisma.CreditCardGetPayload<object>;
type Category = Prisma.CategoryGetPayload<object>;
type CategoryGroup = Prisma.CategoryGroupGetPayload<object>;
type Asset = Prisma.AssetGetPayload<object>;
type Debt = Prisma.DebtGetPayload<object>;
type DebtWithTransactions = Prisma.DebtGetPayload<{
  include: {
    transactions: {
      include: { account: true; category: true; creditCard: true; debt: true };
    };
  };
}>;
type Transaction = Prisma.TransactionGetPayload<{
  include: { account: true; category: true; creditCard: true; debt: true };
}>;
type RecurringEntry = Prisma.RecurringEntryGetPayload<{
  include: { account: true; category: true; creditCard: true; debt: true };
}>;

function categoryLabel(category: Category) {
  return `${category.group || "Geral"} > ${category.name}`;
}

function categoryOptions(categories: Category[]) {
  return categories.map((category) => [category.id, categoryLabel(category)]);
}

export function AccountsManager({ accounts }: { accounts: Account[] }) {
  return (
    <Accordion type="multiple" className="stack">
      {accounts.map((account) => (
        <AccordionItem className="editor" key={account.id} value={account.id}>
          <AccordionTrigger>
            <span>
              <strong>{account.name}</strong>
              <small>{account.institution ?? "Sem instituicao"} - {account.type} - saldo inicial em {shortDate(account.openingBalanceDate)}</small>
            </span>
            <strong>{currency(toNumber(account.currentBalance))}</strong>
          </AccordionTrigger>
          <AccordionContent>
          <form action={updateAccount}>
            <input type="hidden" name="id" value={account.id} />
            <Field>Nome<Input name="name" required defaultValue={account.name} /></Field>
            <Field>Tipo<SelectField name="type" items={accountTypes} defaultValue={account.type} /></Field>
            <Field>Instituicao<Input name="institution" defaultValue={account.institution ?? ""} /></Field>
            <Field>Saldo inicial<Input name="openingBalance" type="number" step="0.01" required defaultValue={toNumber(account.openingBalance)} /></Field>
            <Field>Data do saldo inicial<Input name="openingBalanceDate" type="date" required defaultValue={dateInputValue(account.openingBalanceDate)} /></Field>
            <Button className="span-2">Salvar dados da conta</Button>
          </form>
          <form action={recalculateAccount} className="delete-form">
            <input type="hidden" name="id" value={account.id} />
            <Button variant="secondary" size="sm" type="submit">Recalcular saldo</Button>
          </form>
          <DeleteForm action={deleteAccount} id={account.id} label="Excluir conta" />
          </AccordionContent>
        </AccordionItem>
      ))}
      {!accounts.length ? <EmptyState>Nenhuma conta cadastrada.</EmptyState> : null}
    </Accordion>
  );
}

export function NewAccountForm() {
  return (
    <form action={createAccount}>
      <Field>Nome<Input name="name" required placeholder="Conta principal" /></Field>
      <Field>Tipo<SelectField name="type" items={accountTypes} /></Field>
      <Field>Instituicao<Input name="institution" placeholder="Banco" /></Field>
      <Field>Saldo inicial<Input name="openingBalance" type="number" step="0.01" required /></Field>
      <Field>Data do saldo inicial<Input name="openingBalanceDate" type="date" required /></Field>
      <Button className="span-2"><Plus size={16} /> Adicionar conta</Button>
    </form>
  );
}

export function CreditCardsManager({ cards }: { cards: CreditCard[] }) {
  return (
    <Accordion type="multiple" className="stack">
      {cards.map((card) => (
        <AccordionItem className="editor" key={card.id} value={card.id}>
          <AccordionTrigger>
            <span>
              <strong>{card.name}</strong>
              <small>{card.issuer} - fecha dia {card.closingDay} - vence dia {card.dueDay}</small>
            </span>
            <strong>{currency(toNumber(card.currentBalance))}</strong>
          </AccordionTrigger>
          <AccordionContent>
          <form action={updateCreditCard}>
            <input type="hidden" name="id" value={card.id} />
            <Field>Nome<Input name="name" required defaultValue={card.name} /></Field>
            <Field>Bandeira/emissor<Input name="issuer" required defaultValue={card.issuer} /></Field>
            <Field>Limite<Input name="limitAmount" type="number" step="0.01" required defaultValue={toNumber(card.limitAmount)} /></Field>
            <Field>Saldo atual<Input name="currentBalance" type="number" step="0.01" required defaultValue={toNumber(card.currentBalance)} /></Field>
            <Field>Fechamento<Input name="closingDay" type="number" min="1" max="31" required defaultValue={card.closingDay} /></Field>
            <Field>Vencimento<Input name="dueDay" type="number" min="1" max="31" required defaultValue={card.dueDay} /></Field>
            <Button className="span-2">Salvar</Button>
          </form>
          <DeleteForm action={deleteCreditCard} id={card.id} label="Excluir cartao" />
          </AccordionContent>
        </AccordionItem>
      ))}
      {!cards.length ? <EmptyState>Nenhum cartao cadastrado.</EmptyState> : null}
    </Accordion>
  );
}

export function NewCreditCardForm() {
  return (
    <form action={createCreditCard}>
      <Field>Nome<Input name="name" required placeholder="Cartao principal" /></Field>
      <Field>Bandeira/emissor<Input name="issuer" required placeholder="Visa, Mastercard..." /></Field>
      <Field>Limite<Input name="limitAmount" type="number" step="0.01" required /></Field>
      <Field>Saldo atual<Input name="currentBalance" type="number" step="0.01" required defaultValue="0" /></Field>
      <Field>Fechamento<Input name="closingDay" type="number" min="1" max="31" required /></Field>
      <Field>Vencimento<Input name="dueDay" type="number" min="1" max="31" required /></Field>
      <Button className="span-2"><Plus size={16} /> Adicionar cartao</Button>
    </form>
  );
}

function categoryTypeLabel(type: string) {
  return type === "INCOME" ? "Receita" : "Despesa";
}

export function CategoriesManager({ categories, groups }: { categories: Category[]; groups: CategoryGroup[] }) {
  const rows = new Map<string, { group: CategoryGroup | null; name: string; type: string; categories: Category[] }>();

  for (const group of groups) {
    rows.set(`${group.type}:${group.name}`, { group, name: group.name, type: group.type, categories: [] });
  }

  for (const category of categories) {
    const name = category.group || "Geral";
    const key = `${category.type}:${name}`;
    const row = rows.get(key) ?? { group: null, name, type: category.type, categories: [] };
    row.categories.push(category);
    rows.set(key, row);
  }

  const orderedRows = Array.from(rows.values()).sort((a, b) => {
    const typeCompare = a.type.localeCompare(b.type, "pt-BR");
    return typeCompare || a.name.localeCompare(b.name, "pt-BR");
  });

  if (!orderedRows.length) return <EmptyState>Nenhuma categoria cadastrada.</EmptyState>;

  return (
    <Table>
      <THead>
        <TR>
          <TH>Grupo</TH>
          <TH>Categoria</TH>
          <TH>Tipo</TH>
          <TH>Cor</TH>
          <TH>Acoes</TH>
        </TR>
      </THead>
      <TBody>
        {orderedRows.map((row) => (
          <Fragment key={`${row.type}:${row.name}`}>
            <TR className="category-table-group" key={`${row.type}:${row.name}`}>
              <TD><strong>{row.name}</strong></TD>
              <TD>{row.categories.length ? `${row.categories.length} categoria${row.categories.length === 1 ? "" : "s"}` : "Sem categorias"}</TD>
              <TD>{categoryTypeLabel(row.type)}</TD>
              <TD>-</TD>
              <TD>
                <div className="row-actions">
                  {row.group ? <CategoryGroupEditDialog group={row.group} /> : null}
                  {row.group && !row.categories.length ? (
                    <DeleteForm action={deleteCategoryGroup} id={row.group.id} label="Excluir grupo" />
                  ) : null}
                </div>
              </TD>
            </TR>
            {row.categories.map((category) => (
              <TR key={category.id}>
                <TD />
                <TD><strong>{category.name}</strong></TD>
                <TD><Badge><span className="dot" style={{ background: category.color }} /> {categoryTypeLabel(category.type)}</Badge></TD>
                <TD><span className="color-swatch" style={{ background: category.color }} /></TD>
                <TD>
                  <CategoryEditDialog category={category} groups={groups} />
                </TD>
              </TR>
            ))}
          </Fragment>
        ))}
      </TBody>
    </Table>
  );
}

export function CategoryGroupCreateDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline"><Plus size={16} /> Novo grupo</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo grupo</DialogTitle>
          <DialogDescription>Crie um agrupador para organizar receitas ou despesas.</DialogDescription>
        </DialogHeader>
        <form action={createCategoryGroup}>
          <Field>Nome do grupo<Input name="name" required placeholder="Ex.: Moradia" /></Field>
          <Field>Tipo<SelectField name="type" items={[["INCOME", "Receita"], ["EXPENSE", "Despesa"]]} /></Field>
          <div className="form-actions span-2">
            <Button><Plus size={16} /> Adicionar grupo</Button>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancelar</Button>
            </DialogClose>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CategoryGroupEditDialog({ group }: { group: CategoryGroup }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">Editar grupo</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{group.name}</DialogTitle>
          <DialogDescription>Edite o nome e o tipo do grupo. As categorias vinculadas serao atualizadas junto.</DialogDescription>
        </DialogHeader>
        <form action={updateCategoryGroup}>
          <input type="hidden" name="id" value={group.id} />
          <Field>Nome do grupo<Input name="name" required defaultValue={group.name} /></Field>
          <Field>Tipo<SelectField name="type" items={[["INCOME", "Receita"], ["EXPENSE", "Despesa"]]} defaultValue={group.type} /></Field>
          <div className="form-actions span-2">
            <Button>Salvar grupo</Button>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancelar</Button>
            </DialogClose>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CategoryCreateDialog({ groups }: { groups: CategoryGroup[] }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button><Plus size={16} /> Nova categoria</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova categoria</DialogTitle>
          <DialogDescription>Cadastre uma categoria dentro de um grupo.</DialogDescription>
        </DialogHeader>
        <CategoryForm action={createCategory} groups={groups} />
      </DialogContent>
    </Dialog>
  );
}

function CategoryEditDialog({ category, groups }: { category: Category; groups: CategoryGroup[] }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">Editar</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category.group} &gt; {category.name}</DialogTitle>
          <DialogDescription>Edite o grupo, nome, tipo e cor da categoria.</DialogDescription>
        </DialogHeader>
        <CategoryForm action={updateCategory} category={category} groups={groups} />
        <DeleteForm action={deleteCategory} id={category.id} label="Excluir categoria" />
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({
  action,
  category,
  groups
}: {
  action: (formData: FormData) => Promise<void>;
  category?: Category;
  groups: CategoryGroup[];
}) {
  const type = category?.type ?? "INCOME";
  const groupOptions = Array.from(new Set(groups.map((group) => group.name)))
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .map((group) => [group, group]);
  const selectedGroup = category?.group ?? groupOptions[0]?.[0] ?? "Geral";

  return (
    <form action={action}>
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      <Field>Grupo<SelectField name="group" items={groupOptions.length ? groupOptions : [["Geral", "Geral"]]} defaultValue={selectedGroup} /></Field>
      <Field>Nome da categoria<Input name="name" required placeholder="Ex.: Aluguel" defaultValue={category?.name ?? ""} /></Field>
      <Field>Tipo<SelectField name="type" items={[["INCOME", "Receita"], ["EXPENSE", "Despesa"]]} defaultValue={type} /></Field>
      <Field>Cor<Input name="color" type="color" required defaultValue={category?.color ?? "#0f766e"} /></Field>
      <div className="form-actions span-2">
        <Button><Plus size={16} /> Salvar</Button>
        <DialogClose asChild>
          <Button type="button" variant="outline">Cancelar</Button>
        </DialogClose>
      </div>
    </form>
  );
}

export function TransactionForm({
  accounts,
  categories,
  creditCards,
  debts
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
}) {
  return (
    <form action={createTransaction}>
      <Field>Descricao<Input name="description" required placeholder="Lancamento" /></Field>
      <Field>Tipo<SelectField name="type" items={transactionTypes} /></Field>
      <Field>Valor<Input name="amount" type="number" step="0.01" required /></Field>
      <Field>Amortizacao<Input name="amortizationAmount" type="number" step="0.01" /></Field>
      <Field>Juros<Input name="interestAmount" type="number" step="0.01" /></Field>
      <Field>Seguros<Input name="insuranceAmount" type="number" step="0.01" /></Field>
      <Field>Taxas<Input name="feeAmount" type="number" step="0.01" /></Field>
      <Field>Indice<SelectField name="monetaryCorrectionIndex" items={correctionIndices} includeBlank /></Field>
      <Field>Correcao monetaria R$<Input name="monetaryCorrectionAmount" type="number" step="0.01" /></Field>
      <Field>Vencimento<Input name="dueDate" type="date" required /></Field>
      <Field>Competencia<Input name="competenceDate" type="date" /></Field>
      <Field>Pagamento<Input name="paidAt" type="date" /></Field>
      <Field>Conta<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank /></Field>
      <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories)} includeBlank /></Field>
      <Field>Cartao<SelectField name="creditCardId" items={creditCards.map((card) => [card.id, card.name])} includeBlank /></Field>
      <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} includeBlank /></Field>
      <Field className="span-2">Notas<Textarea name="notes" placeholder="Observacoes" /></Field>
      <Button className="span-2"><Plus size={16} /> Adicionar lancamento</Button>
    </form>
  );
}

export function PayableReceivableCreateDialog({
  accounts,
  categories,
  creditCards,
  debts,
  kind
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
  kind: "payable" | "receivable";
}) {
  const isPayable = kind === "payable";
  const type = isPayable ? "EXPENSE" : "INCOME";
  const title = isPayable ? "Nova conta a pagar" : "Nova conta a receber";
  const description = isPayable
    ? "Cadastre uma despesa em aberto, com vencimento, conta, categoria e demais valores."
    : "Cadastre uma receita em aberto, com vencimento, conta, categoria e observacoes.";
  const categoryType = isPayable ? "EXPENSE" : "INCOME";

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Plus size={16} />
          {title}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form action={createPayableReceivableTransaction}>
          <input type="hidden" name="type" value={type} />
          <Field>Descricao<Input name="description" required placeholder={isPayable ? "Fornecedor, boleto, financiamento..." : "Cliente, salario, recebimento..."} /></Field>
          <Field>Valor total<Input name="amount" type="number" step="0.01" required /></Field>
          <Field>Parcelas<Input name="installments" type="number" min="1" max="120" required defaultValue="1" /></Field>
          <Field>Primeiro vencimento<Input name="dueDate" type="date" required /></Field>
          <Field>Primeira competencia<Input name="competenceDate" type="date" /></Field>
          <Field>{isPayable ? "Pagamento" : "Recebimento"}<Input name="paidAt" type="date" /></Field>
          <Field>Conta<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank /></Field>
          <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories.filter((category) => category.type === categoryType))} includeBlank /></Field>
          {isPayable ? (
            <>
              <Field>Cartao<SelectField name="creditCardId" items={creditCards.map((card) => [card.id, card.name])} includeBlank /></Field>
              <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} includeBlank /></Field>
              <Field>Amortizacao<Input name="amortizationAmount" type="number" step="0.01" /></Field>
              <Field>Juros<Input name="interestAmount" type="number" step="0.01" /></Field>
              <Field>Seguros<Input name="insuranceAmount" type="number" step="0.01" /></Field>
              <Field>Taxas<Input name="feeAmount" type="number" step="0.01" /></Field>
              <Field>Indice<SelectField name="monetaryCorrectionIndex" items={correctionIndices} includeBlank /></Field>
              <Field>Correcao monetaria R$<Input name="monetaryCorrectionAmount" type="number" step="0.01" /></Field>
            </>
          ) : null}
          <Field className="span-2">Notas<Textarea name="notes" placeholder="Observacoes" /></Field>
          <div className="form-actions span-2">
            <Button>
              <Plus size={16} />
              Cadastrar
            </Button>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancelar</Button>
            </DialogClose>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TransactionsTable({
  accounts,
  categories,
  creditCards,
  debts,
  transactions
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
  transactions: Transaction[];
}) {
  return (
    <Table>
      <THead>
        <TR>
          <TH>Descricao</TH>
          <TH>Tipo</TH>
          <TH>Categoria</TH>
          <TH>Conta</TH>
          <TH>Cartao</TH>
          <TH>Divida</TH>
          <TH>Parcela</TH>
          <TH>Amortizacao</TH>
          <TH>Juros</TH>
          <TH>Seguros</TH>
          <TH>Taxas</TH>
          <TH>Correcao</TH>
          <TH>Vencimento</TH>
          <TH>Competencia</TH>
          <TH>Pagamento</TH>
          <TH>Valor</TH>
          <TH>Acoes</TH>
        </TR>
      </THead>
      <TBody>
        {transactions.map((transaction) => (
          <TR key={transaction.id}>
            <TD><strong>{transaction.description}</strong></TD>
            <TD>{transaction.type}</TD>
            <TD>{transaction.category ? categoryLabel(transaction.category) : "-"}</TD>
            <TD>{transaction.account?.name ?? "-"}</TD>
            <TD>{transaction.creditCard?.name ?? "-"}</TD>
            <TD>{transaction.debt?.description ?? "-"}</TD>
            <TD>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TD>
            <TD>{transaction.amortizationAmount ? currency(toNumber(transaction.amortizationAmount)) : "-"}</TD>
            <TD>{transaction.interestAmount ? currency(toNumber(transaction.interestAmount)) : "-"}</TD>
            <TD>{transaction.insuranceAmount ? currency(toNumber(transaction.insuranceAmount)) : "-"}</TD>
            <TD>{transaction.feeAmount ? currency(toNumber(transaction.feeAmount)) : "-"}</TD>
            <TD>{transaction.monetaryCorrectionAmount ? `${transaction.monetaryCorrectionIndex ?? "-"} ${currency(toNumber(transaction.monetaryCorrectionAmount))}` : "-"}</TD>
            <TD>{shortDate(transaction.dueDate)}</TD>
            <TD>{shortDate(transaction.competenceDate)}</TD>
            <TD>{shortDate(transaction.paidAt)}</TD>
            <TD className={transaction.type === "EXPENSE" ? "money-negative" : "money-positive"}>{currency(toNumber(transaction.amount))}</TD>
            <TD>
              <TransactionEditDialog
                accounts={accounts}
                categories={categories}
                creditCards={creditCards}
                debts={debts}
                showDelete
                transaction={transaction}
              />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

export function OpenTransactionsTable({
  transactions,
  kind,
  accounts,
  categories,
  creditCards,
  debts
}: {
  transactions: Transaction[];
  kind: "payable" | "receivable";
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
}) {
  return (
    <Table>
      <THead>
        <TR>
          <TH>Vencimento</TH>
          <TH>Descricao</TH>
          <TH>Categoria</TH>
          <TH>Conta</TH>
          <TH>Valor</TH>
          <TH>Acoes</TH>
        </TR>
      </THead>
      <TBody>
        {transactions.map((transaction) => (
          <TR key={transaction.id}>
            <TD>{shortDate(transaction.dueDate)}</TD>
            <TD><strong>{transaction.description}</strong></TD>
            <TD>{transaction.category ? categoryLabel(transaction.category) : "-"}</TD>
            <TD>{transaction.account?.name ?? "-"}</TD>
            <TD className={kind === "payable" ? "money-negative" : "money-positive"}>{currency(toNumber(transaction.amount))}</TD>
            <TD>
              <div className="row-actions">
                <PayableReceivableDialog
                  accounts={accounts}
                  categories={categories}
                  creditCards={creditCards}
                  debts={debts}
                  transaction={transaction}
                />
                <form action={markTransactionPaid} className="row-action-form">
                  <input type="hidden" name="id" value={transaction.id} />
                  <Input aria-label="Data do pagamento" className="action-date" name="paidAt" type="date" defaultValue={dateInputValue(new Date())} />
                  <Button size="sm">{kind === "payable" ? "Marcar pago" : "Marcar recebido"}</Button>
                </form>
              </div>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

export function PaidTransactionsTable({
  transactions,
  kind,
  accounts,
  categories,
  creditCards,
  debts
}: {
  transactions: Transaction[];
  kind: "payable" | "receivable";
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
}) {
  return (
    <Table>
      <THead>
        <TR>
          <TH>Pagamento</TH>
          <TH>Descricao</TH>
          <TH>Conta</TH>
          <TH>Valor</TH>
          <TH>Acoes</TH>
        </TR>
      </THead>
      <TBody>
        {transactions.map((transaction) => (
          <TR key={transaction.id}>
            <TD>{shortDate(transaction.paidAt)}</TD>
            <TD><strong>{transaction.description}</strong></TD>
            <TD>{transaction.account?.name ?? "-"}</TD>
            <TD className={kind === "payable" ? "money-negative" : "money-positive"}>{currency(toNumber(transaction.amount))}</TD>
            <TD>
              <div className="row-actions">
                <PayableReceivableDialog
                  accounts={accounts}
                  categories={categories}
                  creditCards={creditCards}
                  debts={debts}
                  transaction={transaction}
                />
                <form action={markTransactionOpen} className="row-action-form">
                  <input type="hidden" name="id" value={transaction.id} />
                  <Button variant="secondary" size="sm">Reabrir</Button>
                </form>
              </div>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

function PayableReceivableDialog({
  accounts,
  categories,
  creditCards,
  debts,
  transaction
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
  transaction: Transaction;
}) {
  return (
    <TransactionEditDialog
      accounts={accounts}
      categories={categories}
      creditCards={creditCards}
      debts={debts}
      description="Edite valor, juros e correcao monetaria desta parcela."
      transaction={transaction}
    />
  );
}

export function TransactionEditDialog({
  accounts,
  categories,
  creditCards,
  debts,
  description = "Edite os dados deste lancamento.",
  showDelete = false,
  transaction
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
  description?: string;
  showDelete?: boolean;
  transaction: Transaction;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Editar</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{transaction.description}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form action={updateTransaction}>
          <input type="hidden" name="id" value={transaction.id} />
          <Field>Descricao<Input name="description" required defaultValue={transaction.description} /></Field>
          <Field>Tipo<SelectField name="type" items={transactionTypes} defaultValue={transaction.type} /></Field>
          <Field>Valor total<Input name="amount" type="number" step="0.01" required defaultValue={toNumber(transaction.amount)} /></Field>
          <Field>Amortizacao<Input name="amortizationAmount" type="number" step="0.01" defaultValue={transaction.amortizationAmount ? toNumber(transaction.amortizationAmount) : ""} /></Field>
          <Field>Juros<Input name="interestAmount" type="number" step="0.01" defaultValue={transaction.interestAmount ? toNumber(transaction.interestAmount) : ""} /></Field>
          <Field>Seguros<Input name="insuranceAmount" type="number" step="0.01" defaultValue={transaction.insuranceAmount ? toNumber(transaction.insuranceAmount) : ""} /></Field>
          <Field>Taxas<Input name="feeAmount" type="number" step="0.01" defaultValue={transaction.feeAmount ? toNumber(transaction.feeAmount) : ""} /></Field>
          <Field>Indice de correcao<SelectField name="monetaryCorrectionIndex" items={correctionIndices} includeBlank defaultValue={transaction.monetaryCorrectionIndex} /></Field>
          <Field>Correcao monetaria R$<Input name="monetaryCorrectionAmount" type="number" step="0.01" defaultValue={transaction.monetaryCorrectionAmount ? toNumber(transaction.monetaryCorrectionAmount) : ""} /></Field>
          <Field>Vencimento<Input name="dueDate" type="date" required defaultValue={dateInputValue(transaction.dueDate)} /></Field>
          <Field>Competencia<Input name="competenceDate" type="date" defaultValue={dateInputValue(transaction.competenceDate ?? transaction.dueDate)} /></Field>
          <Field>Pagamento<Input name="paidAt" type="date" defaultValue={dateInputValue(transaction.paidAt)} /></Field>
          <Field>Conta<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank defaultValue={transaction.accountId} /></Field>
          <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories)} includeBlank defaultValue={transaction.categoryId} /></Field>
          <Field>Cartao<SelectField name="creditCardId" items={creditCards.map((card) => [card.id, card.name])} includeBlank defaultValue={transaction.creditCardId} /></Field>
          <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} includeBlank defaultValue={transaction.debtId} /></Field>
          <Field className="span-2">Notas<Textarea name="notes" defaultValue={transaction.notes ?? ""} /></Field>
          <div className="form-actions span-2">
            <Button>Salvar</Button>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancelar</Button>
            </DialogClose>
          </div>
        </form>
        {showDelete ? <DeleteForm action={deleteTransaction} id={transaction.id} label="Excluir lancamento" /> : null}
      </DialogContent>
    </Dialog>
  );
}

export function RecurringEntryForm({
  accounts,
  categories,
  creditCards,
  debts
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
}) {
  return (
    <form action={createRecurringEntry}>
      <Field>Descricao<Input name="description" required /></Field>
      <Field>Tipo<SelectField name="type" items={[["EXPENSE", "Pagamento"], ["INCOME", "Recebimento"]]} /></Field>
      <Field>Valor<Input name="amount" type="number" step="0.01" required /></Field>
      <Field>Frequencia<SelectField name="frequency" items={recurrenceFrequencies} /></Field>
      <Field>Proximo vencimento<Input name="nextDueDate" type="date" required /></Field>
      <Field>Conta<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank /></Field>
      <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories)} includeBlank /></Field>
      <Field>Cartao<SelectField name="creditCardId" items={creditCards.map((card) => [card.id, card.name])} includeBlank /></Field>
      <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} includeBlank /></Field>
      <Field className="span-2">Notas<Textarea name="notes" /></Field>
      <Field className="checkbox-field"><Checkbox name="active" defaultChecked /> Ativo</Field>
      <Button><Plus size={16} /> Criar recorrente</Button>
    </form>
  );
}

export function RecurringEntriesManager({
  entries,
  accounts,
  categories,
  creditCards,
  debts
}: {
  entries: RecurringEntry[];
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
}) {
  return (
    <Accordion type="multiple" className="stack">
      {entries.map((entry) => (
        <AccordionItem className="editor" key={entry.id} value={entry.id}>
          <AccordionTrigger>
            <span>
              <strong>{entry.description}</strong>
              <small>{entry.frequency} - proximo em {shortDate(entry.nextDueDate)} - {entry.active ? "ativo" : "inativo"}</small>
            </span>
            <strong>{currency(toNumber(entry.amount))}</strong>
          </AccordionTrigger>
          <AccordionContent>
          <form action={generateRecurringTransaction} className="delete-form">
            <input type="hidden" name="id" value={entry.id} />
            <Button size="sm">Gerar proximo lancamento</Button>
          </form>
          <form action={updateRecurringEntry}>
            <input type="hidden" name="id" value={entry.id} />
            <Field>Descricao<Input name="description" required defaultValue={entry.description} /></Field>
            <Field>Tipo<SelectField name="type" items={[["EXPENSE", "Pagamento"], ["INCOME", "Recebimento"]]} defaultValue={entry.type} /></Field>
            <Field>Valor<Input name="amount" type="number" step="0.01" required defaultValue={toNumber(entry.amount)} /></Field>
            <Field>Frequencia<SelectField name="frequency" items={recurrenceFrequencies} defaultValue={entry.frequency} /></Field>
            <Field>Proximo vencimento<Input name="nextDueDate" type="date" required defaultValue={dateInputValue(entry.nextDueDate)} /></Field>
            <Field>Conta<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank defaultValue={entry.accountId} /></Field>
            <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories)} includeBlank defaultValue={entry.categoryId} /></Field>
            <Field>Cartao<SelectField name="creditCardId" items={creditCards.map((card) => [card.id, card.name])} includeBlank defaultValue={entry.creditCardId} /></Field>
            <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} includeBlank defaultValue={entry.debtId} /></Field>
            <Field className="span-2">Notas<Textarea name="notes" defaultValue={entry.notes ?? ""} /></Field>
            <Field className="checkbox-field"><Checkbox name="active" defaultChecked={entry.active} /> Ativo</Field>
            <Button>Salvar</Button>
          </form>
          <DeleteForm action={deleteRecurringEntry} id={entry.id} label="Excluir recorrente" />
          </AccordionContent>
        </AccordionItem>
      ))}
      {!entries.length ? <EmptyState>Nenhum recorrente cadastrado.</EmptyState> : null}
    </Accordion>
  );
}

export function InstallmentPurchaseForm({
  cards,
  categories
}: {
  cards: CreditCard[];
  categories: Category[];
}) {
  return (
    <form action={createInstallmentPurchase}>
      <Field>Descricao<Input name="description" required placeholder="Notebook, viagem, curso..." /></Field>
      <Field>Cartao<SelectField name="creditCardId" items={cards.map((card) => [card.id, card.name])} /></Field>
      <Field>Valor total<Input name="totalAmount" type="number" step="0.01" required /></Field>
      <Field>Parcelas<Input name="installments" type="number" min="2" max="60" required defaultValue="2" /></Field>
      <Field>Primeiro vencimento<Input name="firstDueDate" type="date" required /></Field>
      <Field>Primeira competencia<Input name="firstCompetenceDate" type="date" /></Field>
      <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories.filter((category) => category.type === "EXPENSE"))} includeBlank /></Field>
      <Field className="span-2">Notas<Textarea name="notes" placeholder="Observacoes da compra" /></Field>
      <Button className="span-2"><Plus size={16} /> Lancar compra parcelada</Button>
    </form>
  );
}

export function AssetsManager({ assets }: { assets: Asset[] }) {
  return (
    <Accordion type="multiple" className="stack">
      {assets.map((asset) => (
        <AccordionItem className="editor" key={asset.id} value={asset.id}>
          <AccordionTrigger>
            <span>
              <strong>{asset.name}</strong>
              <small>{asset.type} - adquirido em {shortDate(asset.acquiredAt)}</small>
            </span>
            <strong>{currency(toNumber(asset.currentValue))}</strong>
          </AccordionTrigger>
          <AccordionContent>
          <form action={updateAsset}>
            <input type="hidden" name="id" value={asset.id} />
            <Field>Nome<Input name="name" required defaultValue={asset.name} /></Field>
            <Field>Tipo<SelectField name="type" items={assetTypes} defaultValue={asset.type} /></Field>
            <Field>Valor de aquisicao<Input name="acquisitionValue" type="number" step="0.01" required defaultValue={toNumber(asset.acquisitionValue)} /></Field>
            <Field>Valor atual<Input name="currentValue" type="number" step="0.01" required defaultValue={toNumber(asset.currentValue)} /></Field>
            <Field>Aquisicao<Input name="acquiredAt" type="date" defaultValue={dateInputValue(asset.acquiredAt)} /></Field>
            <Field>Notas<Input name="notes" defaultValue={asset.notes ?? ""} /></Field>
            <Button className="span-2">Salvar</Button>
          </form>
          <DeleteForm action={deleteAsset} id={asset.id} label="Excluir bem" />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function NewAssetForm() {
  return (
    <form action={createAsset}>
      <Field>Nome<Input name="name" required placeholder="Imovel, investimento..." /></Field>
      <Field>Tipo<SelectField name="type" items={assetTypes} /></Field>
      <Field>Valor de aquisicao<Input name="acquisitionValue" type="number" step="0.01" required /></Field>
      <Field>Valor atual<Input name="currentValue" type="number" step="0.01" required /></Field>
      <Field>Aquisicao<Input name="acquiredAt" type="date" /></Field>
      <Field>Notas<Input name="notes" placeholder="Opcional" /></Field>
      <Button className="span-2"><Plus size={16} /> Adicionar ativo</Button>
    </form>
  );
}

export function DebtsManager({
  debts,
  accounts,
  categories
}: {
  debts: DebtWithTransactions[];
  accounts: Account[];
  categories: Category[];
}) {
  return (
    <Accordion type="multiple" className="stack">
      {debts.map((debt) => (
        <AccordionItem className="editor" key={debt.id} value={debt.id}>
          <AccordionTrigger>
            <span>
              <strong>{debt.description}</strong>
              <small>{debt.creditor} - {debt.status} - vence {shortDate(debt.dueDate)}</small>
            </span>
            <strong>{currency(toNumber(debt.outstandingAmount))}</strong>
          </AccordionTrigger>
          <AccordionContent>
          <div className="modal-panel">
            <div className="page-header">
              <div>
                <div className="eyebrow">Divida</div>
                <h2>{debt.description}</h2>
                <p>{debt.creditor} - {debt.financingType ?? "Tipo nao informado"}</p>
              </div>
            </div>
            <form action={updateDebt}>
              <input type="hidden" name="id" value={debt.id} />
              <Field>Credor<Input name="creditor" required defaultValue={debt.creditor} /></Field>
              <Field>Descricao<Input name="description" required defaultValue={debt.description} /></Field>
              <Field>Tipo de financiamento<SelectField name="financingType" items={financingTypes} includeBlank defaultValue={debt.financingType} /></Field>
              <Field>Valor original<Input name="originalAmount" type="number" step="0.01" required defaultValue={toNumber(debt.originalAmount)} /></Field>
              <Field>Saldo devedor<Input name="outstandingAmount" type="number" step="0.01" required defaultValue={toNumber(debt.outstandingAmount)} /></Field>
              <Field>Taxa % a.a.<Input name="interestRate" type="number" step="0.001" defaultValue={debt.interestRate ? toNumber(debt.interestRate) : ""} /></Field>
              <Field>Vencimento<Input name="dueDate" type="date" defaultValue={dateInputValue(debt.dueDate)} /></Field>
              <Field>Status<SelectField name="status" items={debtStatuses} defaultValue={debt.status} /></Field>
              <div className="form-actions span-2">
                <Button>Salvar dados</Button>
              </div>
            </form>
            <div className="section">
              <h3>Gerar parcelas</h3>
              <p>
                Para SAC e Price, o sistema usa o saldo devedor e a taxa anual da divida.
                No tipo personalizado, usa os valores manuais abaixo.
              </p>
              <DebtInstallmentsForm
                accounts={accounts}
                categories={categories}
                debts={[debt]}
                existingInstallmentsCount={debt.transactions.filter((transaction) => transaction.installmentGroupId).length}
                selectedDebtId={debt.id}
              />
            </div>
            <div className="section">
              <h3>Parcelas associadas</h3>
              <DebtInstallmentsTable debtId={debt.id} transactions={debt.transactions} />
            </div>
            <DeleteForm action={deleteDebt} id={debt.id} label="Excluir divida" />
          </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function DebtInstallmentsTable({ debtId, transactions }: { debtId: string; transactions: Transaction[] }) {
  if (!transactions.length) return <EmptyState>Nenhuma parcela gerada para esta divida.</EmptyState>;

  return (
    <form action={deleteDebtInstallments} className="table-action-form">
      <input type="hidden" name="debtId" value={debtId} />
      <Table>
        <THead>
          <TR>
            <TH className="select-column"><SelectInstallmentsCheckbox /></TH>
            <TH>Situacao</TH>
            <TH>Vencimento</TH>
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
          {transactions.map((transaction) => (
            <TR key={transaction.id}>
              <TD className="select-column">
                <input
                  aria-label={`Selecionar parcela ${transaction.installmentNumber ?? ""}`}
                  className="checkbox"
                  name="transactionIds"
                  type="checkbox"
                  value={transaction.id}
                />
              </TD>
              <TD>{transaction.paidAt ? "Pago" : "A vencer"}</TD>
              <TD>{shortDate(transaction.dueDate)}</TD>
              <TD>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TD>
              <TD>{transaction.amortizationAmount ? currency(toNumber(transaction.amortizationAmount)) : "-"}</TD>
              <TD>{transaction.interestAmount ? currency(toNumber(transaction.interestAmount)) : "-"}</TD>
              <TD>{transaction.insuranceAmount ? currency(toNumber(transaction.insuranceAmount)) : "-"}</TD>
              <TD>{transaction.feeAmount ? currency(toNumber(transaction.feeAmount)) : "-"}</TD>
              <TD>{transaction.monetaryCorrectionAmount ? `${transaction.monetaryCorrectionIndex ?? "-"} ${currency(toNumber(transaction.monetaryCorrectionAmount))}` : "-"}</TD>
              <TD className="money-negative">{currency(toNumber(transaction.amount))}</TD>
            </TR>
          ))}
        </TBody>
      </Table>
      <div className="table-actions">
        <Button variant="destructive"><Trash2 size={16} /> Excluir selecionadas</Button>
      </div>
    </form>
  );
}

export function NewDebtForm() {
  return (
    <form action={createDebt}>
      <Field>Credor<Input name="creditor" required placeholder="Banco, pessoa..." /></Field>
      <Field>Descricao<Input name="description" required placeholder="Financiamento" /></Field>
      <Field>Tipo de financiamento<SelectField name="financingType" items={financingTypes} includeBlank /></Field>
      <Field>Valor original<Input name="originalAmount" type="number" step="0.01" required /></Field>
      <Field>Saldo devedor<Input name="outstandingAmount" type="number" step="0.01" required /></Field>
      <Field>Taxa % a.a.<Input name="interestRate" type="number" step="0.001" /></Field>
      <Field>Vencimento<Input name="dueDate" type="date" /></Field>
      <Field>Status<SelectField name="status" items={debtStatuses} /></Field>
      <Button><Plus size={16} /> Adicionar</Button>
    </form>
  );
}

export function DebtInstallmentsForm({
  debts,
  accounts,
  categories,
  existingInstallmentsCount = 0,
  selectedDebtId
}: {
  debts: Debt[];
  accounts: Account[];
  categories: Category[];
  existingInstallmentsCount?: number;
  selectedDebtId?: string;
}) {
  const selectedDebt = selectedDebtId ? debts.find((debt) => debt.id === selectedDebtId) : null;

  if (existingInstallmentsCount > 0) {
    return (
      <div className="hint">
        Esta divida ja possui {existingInstallmentsCount} parcela{existingInstallmentsCount === 1 ? "" : "s"} gerada{existingInstallmentsCount === 1 ? "" : "s"}.
        Para evitar sobreposicao, edite ou exclua as parcelas existentes antes de gerar uma nova grade.
      </div>
    );
  }

  return (
    <form action={createDebtInstallments}>
      {selectedDebtId ? (
        <input type="hidden" name="debtId" value={selectedDebtId} />
      ) : (
        <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} /></Field>
      )}
      <Field>Conta pagadora<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank /></Field>
      <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories.filter((category) => category.type === "EXPENSE"))} includeBlank /></Field>
      <Field>Parcelas<Input name="installments" type="number" min="1" max="420" required defaultValue="12" /></Field>
      <Field>Primeiro vencimento<Input name="firstDueDate" type="date" required /></Field>
      <Field>Primeira competencia<Input name="firstCompetenceDate" type="date" /></Field>
      {selectedDebt ? (
        <div className="hint span-2">
          Metodo atual: {selectedDebt.financingType ?? "Personalizado"}.
          Saldo usado no calculo: {currency(toNumber(selectedDebt.outstandingAmount))}.
          Taxa anual: {selectedDebt.interestRate ? `${toNumber(selectedDebt.interestRate)}%` : "0%"}.
        </div>
      ) : null}
      <Field>Amortizacao manual<Input name="amortizationAmount" type="number" step="0.01" required defaultValue="0" /></Field>
      <Field>Juros manual<Input name="interestAmount" type="number" step="0.01" required defaultValue="0" /></Field>
      <Field>Seguros por parcela<Input name="insuranceAmount" type="number" step="0.01" required defaultValue="0" /></Field>
      <Field>Taxas por parcela<Input name="feeAmount" type="number" step="0.01" required defaultValue="0" /></Field>
      <Field>Indice<SelectField name="monetaryCorrectionIndex" items={correctionIndices} /></Field>
      <Field>Correcao por parcela R$<Input name="monetaryCorrectionAmount" type="number" step="0.01" required defaultValue="0" /></Field>
      <Field className="span-2">Notas<Textarea name="notes" placeholder="Observacoes sobre a grade de parcelas" /></Field>
      <Button className="span-2"><Plus size={16} /> Gerar parcelas no fluxo</Button>
    </form>
  );
}
