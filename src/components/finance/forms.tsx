import type { Prisma } from "@prisma/client";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/finance/field";
import { FormActions, FormDialog, FormGrid, FormSection } from "@/components/finance/form-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
import { DeleteForm, EmptyState, Money, StatusBadge, TypeBadge, stickyActionCell, stickyActionHead } from "./common";
import { SelectInstallmentsCheckbox } from "./installment-selection";
import { accountTypes, assetTypes, correctionIndices, debtStatuses, financingTypes, optionLabel, recurrenceFrequencies, transactionTypes } from "./constants";
import { SelectField } from "./select";
import { CategoryForm } from "./category-form";
import { BrandLabel, BrandLogo } from "./brand-logo";
import { BrandPicker } from "./brand-picker";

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
  if (!accounts.length) return <EmptyState>Nenhuma conta cadastrada.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Conta</TableHead>
          <TableHead className="hidden md:table-cell">Instituicao</TableHead>
          <TableHead className="hidden sm:table-cell">Tipo</TableHead>
          <TableHead className="hidden lg:table-cell">Saldo inicial</TableHead>
          <TableHead className="text-right">Saldo atual</TableHead>
          <TableHead className={stickyActionHead}>Acoes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {accounts.map((account) => (
          <TableRow key={account.id}>
            <TableCell>
              <span className="flex items-center gap-2">
                <BrandLogo name={account.institution} />
                <strong className="font-medium">{account.name}</strong>
              </span>
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">
              <BrandLabel name={account.institution} fallback="Sem instituicao" />
            </TableCell>
            <TableCell className="hidden sm:table-cell">{optionLabel(accountTypes, account.type)}</TableCell>
            <TableCell className="hidden text-muted-foreground lg:table-cell">{shortDate(account.openingBalanceDate)}</TableCell>
            <TableCell className="text-right">
              <Money value={currency(toNumber(account.currentBalance))} />
            </TableCell>
            <TableCell className={stickyActionCell}>
              <AccountEditDialog account={account} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function AccountFields({ account }: { account?: Account }) {
  return (
    <>
      <Field>Nome<Input name="name" required placeholder="Conta principal" defaultValue={account?.name} /></Field>
      <Field>Tipo<SelectField name="type" items={accountTypes} defaultValue={account?.type} /></Field>
      <Field>Instituicao<BrandPicker name="institution" kind="institution" allowEmpty defaultValue={account?.institution} /></Field>
      <Field>Saldo inicial<Input name="openingBalance" type="number" step="0.01" required defaultValue={account ? toNumber(account.openingBalance) : undefined} /></Field>
      <Field>Data do saldo inicial<Input name="openingBalanceDate" type="date" required defaultValue={account ? dateInputValue(account.openingBalanceDate) : undefined} /></Field>
    </>
  );
}

export function NewAccountForm() {
  return (
    <form action={createAccount}>
      <FormGrid>
        <AccountFields />
        <FormActions submitLabel="Adicionar conta" />
      </FormGrid>
    </form>
  );
}

export function AccountCreateDialog() {
  return (
    <FormDialog
      trigger={<Button><Plus size={16} /> Nova conta</Button>}
      title="Nova conta"
      description="Cadastre uma conta corrente, poupanca, investimento ou dinheiro."
    >
      <NewAccountForm />
    </FormDialog>
  );
}

function AccountEditDialog({ account }: { account: Account }) {
  return (
    <FormDialog
      trigger={<Button size="sm" variant="outline">Editar</Button>}
      title={account.name}
      description="Atualize os dados da conta, recalcule o saldo ou exclua o cadastro."
    >
      <form action={updateAccount}>
        <input type="hidden" name="id" value={account.id} />
        <FormGrid>
          <AccountFields account={account} />
          <FormActions submitLabel="Salvar conta" />
        </FormGrid>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <form action={recalculateAccount}>
          <input type="hidden" name="id" value={account.id} />
          <Button variant="secondary" size="sm" type="submit">Recalcular saldo</Button>
        </form>
        <DeleteForm action={deleteAccount} id={account.id} label="Excluir conta" />
      </div>
    </FormDialog>
  );
}

export function CreditCardsManager({ cards }: { cards: CreditCard[] }) {
  if (!cards.length) return <EmptyState>Nenhum cartao cadastrado.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Cartao</TableHead>
          <TableHead className="hidden md:table-cell">Emissor</TableHead>
          <TableHead className="hidden lg:table-cell">Fecha</TableHead>
          <TableHead className="hidden sm:table-cell">Vence</TableHead>
          <TableHead className="hidden lg:table-cell text-right">Limite</TableHead>
          <TableHead className="text-right">Saldo</TableHead>
          <TableHead className={stickyActionHead}>Acoes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {cards.map((card) => (
          <TableRow key={card.id}>
            <TableCell>
              <span className="flex items-center gap-2">
                <BrandLogo name={card.issuer} />
                <strong className="font-medium">{card.name}</strong>
              </span>
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">
              <BrandLabel name={card.issuer} />
            </TableCell>
            <TableCell className="hidden lg:table-cell">Dia {card.closingDay}</TableCell>
            <TableCell className="hidden sm:table-cell">Dia {card.dueDay}</TableCell>
            <TableCell className="hidden text-right lg:table-cell"><Money value={currency(toNumber(card.limitAmount))} /></TableCell>
            <TableCell className="text-right"><Money tone="negative" value={currency(toNumber(card.currentBalance))} /></TableCell>
            <TableCell className={stickyActionCell}><CreditCardEditDialog card={card} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function CreditCardFields({ card }: { card?: CreditCard }) {
  return (
    <>
      <Field>Nome<Input name="name" required placeholder="Cartao principal" defaultValue={card?.name} /></Field>
      <Field>Bandeira/emissor<BrandPicker name="issuer" kind="issuer" required defaultValue={card?.issuer} customLabel="Outra bandeira" /></Field>
      <Field>Limite<Input name="limitAmount" type="number" step="0.01" required defaultValue={card ? toNumber(card.limitAmount) : undefined} /></Field>
      <Field>Saldo atual<Input name="currentBalance" type="number" step="0.01" required defaultValue={card ? toNumber(card.currentBalance) : "0"} /></Field>
      <Field>Fechamento<Input name="closingDay" type="number" min="1" max="31" required defaultValue={card?.closingDay} /></Field>
      <Field>Vencimento<Input name="dueDay" type="number" min="1" max="31" required defaultValue={card?.dueDay} /></Field>
    </>
  );
}

export function NewCreditCardForm() {
  return (
    <form action={createCreditCard}>
      <FormGrid>
        <CreditCardFields />
        <FormActions submitLabel="Adicionar cartao" />
      </FormGrid>
    </form>
  );
}

export function CreditCardCreateDialog() {
  return (
    <FormDialog
      trigger={<Button><Plus size={16} /> Novo cartao</Button>}
      title="Novo cartao"
      description="Cadastre limite, fechamento e vencimento do cartao."
    >
      <NewCreditCardForm />
    </FormDialog>
  );
}

function CreditCardEditDialog({ card }: { card: CreditCard }) {
  return (
    <FormDialog
      trigger={<Button size="sm" variant="outline">Editar</Button>}
      title={card.name}
      description="Atualize os dados do cartao ou exclua o cadastro."
    >
      <form action={updateCreditCard}>
        <input type="hidden" name="id" value={card.id} />
        <FormGrid>
          <CreditCardFields card={card} />
          <FormActions submitLabel="Salvar cartao" />
        </FormGrid>
      </form>
      <div className="flex justify-end border-t pt-4">
        <DeleteForm action={deleteCreditCard} id={card.id} label="Excluir cartao" />
      </div>
    </FormDialog>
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

  if (!orderedRows.length) return <EmptyState>Nenhum grupo cadastrado.</EmptyState>;

  return (
    <div className="grid gap-4">
      {orderedRows.map((row) => (
        <section className="rounded-2xl border border-border/80 bg-card" key={`${row.type}:${row.name}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div className="min-w-0">
              <h2 className="truncate text-base font-medium tracking-tight">{row.name}</h2>
              <p className="text-sm text-muted-foreground">
                {categoryTypeLabel(row.type)}
                {" · "}
                {row.categories.length ? `${row.categories.length} categoria${row.categories.length === 1 ? "" : "s"}` : "Sem categorias"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {row.group ? <CategoryCreateDialog group={row.group} groups={groups} /> : null}
              {row.group ? <CategoryGroupEditDialog group={row.group} /> : null}
              {row.group && !row.categories.length ? (
                <DeleteForm action={deleteCategoryGroup} id={row.group.id} label="Excluir grupo" />
              ) : null}
            </div>
          </div>
          {row.categories.length ? (
            <ul className="border-t border-border/80">
              {row.categories.map((category) => (
                <li className="flex items-center justify-between gap-3 px-5 py-3" key={category.id}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: category.color }} />
                    <span className="truncate text-sm">{category.name}</span>
                  </div>
                  <CategoryEditDialog category={category} groups={groups} />
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </div>
  );
}

export function CategoryGroupCreateDialog() {
  return (
    <FormDialog
      trigger={<Button><Plus size={16} /> Novo grupo</Button>}
      title="Novo grupo"
      description="Crie um agrupador para organizar receitas ou despesas."
    >
      <form action={createCategoryGroup}>
        <FormGrid>
          <Field>Nome do grupo<Input name="name" required placeholder="Ex.: Moradia" /></Field>
          <Field>Tipo<SelectField name="type" items={[["INCOME", "Receita"], ["EXPENSE", "Despesa"]]} /></Field>
          <FormActions submitLabel="Adicionar grupo" />
        </FormGrid>
      </form>
    </FormDialog>
  );
}

function CategoryGroupEditDialog({ group }: { group: CategoryGroup }) {
  return (
    <FormDialog
      trigger={<Button size="sm" variant="outline">Editar grupo</Button>}
      title={group.name}
      description="Edite o nome e o tipo do grupo. As categorias vinculadas serao atualizadas junto."
    >
      <form action={updateCategoryGroup}>
        <input type="hidden" name="id" value={group.id} />
        <FormGrid>
          <Field>Nome do grupo<Input name="name" required defaultValue={group.name} /></Field>
          <Field>Tipo<SelectField name="type" items={[["INCOME", "Receita"], ["EXPENSE", "Despesa"]]} defaultValue={group.type} /></Field>
          <FormActions submitLabel="Salvar grupo" />
        </FormGrid>
      </form>
    </FormDialog>
  );
}

export function CategoryCreateDialog({ group, groups }: { group: CategoryGroup; groups: CategoryGroup[] }) {
  return (
    <FormDialog
      trigger={<Button size="sm"><Plus size={16} /> Nova categoria</Button>}
      title={`Nova categoria em ${group.name}`}
      description={`A categoria fica neste grupo e herda o tipo ${categoryTypeLabel(group.type).toLowerCase()}.`}
    >
      <CategoryForm action={createCategory} groups={groups} lockedGroup={group} />
    </FormDialog>
  );
}

function CategoryEditDialog({ category, groups }: { category: Category; groups: CategoryGroup[] }) {
  return (
    <FormDialog
      trigger={<Button size="sm" variant="outline">Editar</Button>}
      title={`${category.group} > ${category.name}`}
      description="O tipo acompanha o grupo escolhido."
    >
      <CategoryForm action={updateCategory} category={category} groups={groups} />
      <div className="flex justify-end border-t pt-4">
        <DeleteForm action={deleteCategory} id={category.id} label="Excluir categoria" />
      </div>
    </FormDialog>
  );
}

function TransactionFields({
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
  transaction?: Transaction;
}) {
  return (
    <>
      <FormSection title="Lancamento">
        <Field>Descricao<Input name="description" required placeholder="Lancamento" defaultValue={transaction?.description} /></Field>
        <Field>Tipo<SelectField name="type" items={transactionTypes} defaultValue={transaction?.type} /></Field>
        <Field>Valor<Input name="amount" type="number" step="0.01" required defaultValue={transaction ? toNumber(transaction.amount) : undefined} /></Field>
      </FormSection>
      <FormSection title="Datas">
        <Field>Vencimento<Input name="dueDate" type="date" required defaultValue={transaction ? dateInputValue(transaction.dueDate) : undefined} /></Field>
        <Field>Competencia<Input name="competenceDate" type="date" defaultValue={transaction ? dateInputValue(transaction.competenceDate ?? transaction.dueDate) : undefined} /></Field>
        <Field>Pagamento<Input name="paidAt" type="date" defaultValue={transaction ? dateInputValue(transaction.paidAt) : undefined} /></Field>
      </FormSection>
      <FormSection title="Vinculos">
        <Field>Conta<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank defaultValue={transaction?.accountId} /></Field>
        <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories)} includeBlank defaultValue={transaction?.categoryId} /></Field>
        <Field>Cartao<SelectField name="creditCardId" items={creditCards.map((card) => [card.id, card.name])} includeBlank defaultValue={transaction?.creditCardId} /></Field>
        <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} includeBlank defaultValue={transaction?.debtId} /></Field>
      </FormSection>
      <details className="rounded-xl border border-border/80 px-4 py-3 sm:col-span-2">
        <summary className="cursor-pointer text-sm font-medium">Encargos e correcao</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field>Amortizacao<Input name="amortizationAmount" type="number" step="0.01" defaultValue={transaction?.amortizationAmount ? toNumber(transaction.amortizationAmount) : ""} /></Field>
          <Field>Juros<Input name="interestAmount" type="number" step="0.01" defaultValue={transaction?.interestAmount ? toNumber(transaction.interestAmount) : ""} /></Field>
          <Field>Seguros<Input name="insuranceAmount" type="number" step="0.01" defaultValue={transaction?.insuranceAmount ? toNumber(transaction.insuranceAmount) : ""} /></Field>
          <Field>Taxas<Input name="feeAmount" type="number" step="0.01" defaultValue={transaction?.feeAmount ? toNumber(transaction.feeAmount) : ""} /></Field>
          <Field>Indice<SelectField name="monetaryCorrectionIndex" items={correctionIndices} includeBlank defaultValue={transaction?.monetaryCorrectionIndex} /></Field>
          <Field>Correcao monetaria R$<Input name="monetaryCorrectionAmount" type="number" step="0.01" defaultValue={transaction?.monetaryCorrectionAmount ? toNumber(transaction.monetaryCorrectionAmount) : ""} /></Field>
        </div>
      </details>
      <Field className="sm:col-span-2">Notas<Textarea name="notes" placeholder="Observacoes" defaultValue={transaction?.notes ?? ""} /></Field>
    </>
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
      <FormGrid>
        <TransactionFields accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} />
        <FormActions submitLabel="Adicionar lancamento" />
      </FormGrid>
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
    <FormDialog
      trigger={<Button><Plus size={16} />{title}</Button>}
      title={title}
      description={description}
    >
      <form action={createPayableReceivableTransaction}>
        <input type="hidden" name="type" value={type} />
        <FormGrid>
          <FormSection title="Lancamento">
            <Field>Descricao<Input name="description" required placeholder={isPayable ? "Fornecedor, boleto, financiamento..." : "Cliente, salario, recebimento..."} /></Field>
            <Field>Valor total<Input name="amount" type="number" step="0.01" required /></Field>
            <Field>Parcelas<Input name="installments" type="number" min="1" max="120" required defaultValue="1" /></Field>
          </FormSection>
          <FormSection title="Datas">
            <Field>Primeiro vencimento<Input name="dueDate" type="date" required /></Field>
            <Field>Primeira competencia<Input name="competenceDate" type="date" /></Field>
            <Field>{isPayable ? "Pagamento" : "Recebimento"}<Input name="paidAt" type="date" /></Field>
          </FormSection>
          <FormSection title="Vinculos">
            <Field>Conta<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank /></Field>
            <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories.filter((category) => category.type === categoryType))} includeBlank /></Field>
            {isPayable ? (
              <>
                <Field>Cartao<SelectField name="creditCardId" items={creditCards.map((card) => [card.id, card.name])} includeBlank /></Field>
                <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} includeBlank /></Field>
              </>
            ) : null}
          </FormSection>
          {isPayable ? (
            <details className="rounded-xl border border-border/80 px-4 py-3 sm:col-span-2">
              <summary className="cursor-pointer text-sm font-medium">Encargos e correcao</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field>Amortizacao<Input name="amortizationAmount" type="number" step="0.01" /></Field>
                <Field>Juros<Input name="interestAmount" type="number" step="0.01" /></Field>
                <Field>Seguros<Input name="insuranceAmount" type="number" step="0.01" /></Field>
                <Field>Taxas<Input name="feeAmount" type="number" step="0.01" /></Field>
                <Field>Indice<SelectField name="monetaryCorrectionIndex" items={correctionIndices} includeBlank /></Field>
                <Field>Correcao monetaria R$<Input name="monetaryCorrectionAmount" type="number" step="0.01" /></Field>
              </div>
            </details>
          ) : null}
          <Field className="sm:col-span-2">Notas<Textarea name="notes" placeholder="Observacoes" /></Field>
          <FormActions submitLabel="Cadastrar" />
        </FormGrid>
      </form>
    </FormDialog>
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
  if (!transactions.length) return <EmptyState>Nenhum lancamento neste periodo.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Descricao</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead className="hidden md:table-cell">Categoria</TableHead>
          <TableHead className="hidden lg:table-cell">Origem</TableHead>
          <TableHead>Vencimento</TableHead>
          <TableHead className="hidden sm:table-cell">Situacao</TableHead>
          <TableHead className="text-right">Valor</TableHead>
          <TableHead className={stickyActionHead}>Acoes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((transaction) => (
          <TableRow key={transaction.id}>
            <TableCell>
              <strong className="font-medium">{transaction.description}</strong>
              {transaction.installmentNumber && transaction.totalInstallments ? (
                <small className="mt-0.5 block text-xs text-muted-foreground">
                  Parcela {transaction.installmentNumber}/{transaction.totalInstallments}
                </small>
              ) : null}
            </TableCell>
            <TableCell><TypeBadge type={transaction.type} /></TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">{transaction.category ? categoryLabel(transaction.category) : "-"}</TableCell>
            <TableCell className="hidden text-muted-foreground lg:table-cell">
              {transaction.account?.name ?? transaction.creditCard?.name ?? transaction.debt?.description ?? "-"}
            </TableCell>
            <TableCell>{shortDate(transaction.dueDate)}</TableCell>
            <TableCell className="hidden sm:table-cell">
              <StatusBadge tone={transaction.paidAt ? "positive" : "warning"}>
                {transaction.paidAt ? `Pago em ${shortDate(transaction.paidAt)}` : "Em aberto"}
              </StatusBadge>
            </TableCell>
            <TableCell className="text-right">
              <Money
                tone={transaction.type === "EXPENSE" ? "negative" : "positive"}
                value={currency(toNumber(transaction.amount))}
              />
            </TableCell>
            <TableCell className={stickyActionCell}>
              <TransactionEditDialog
                accounts={accounts}
                categories={categories}
                creditCards={creditCards}
                debts={debts}
                showDelete
                transaction={transaction}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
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
  if (!transactions.length) {
    return <EmptyState>{kind === "payable" ? "Nenhuma conta a pagar em aberto." : "Nenhuma conta a receber em aberto."}</EmptyState>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Vencimento</TableHead>
          <TableHead>Descricao</TableHead>
          <TableHead className="hidden md:table-cell">Categoria</TableHead>
          <TableHead className="hidden sm:table-cell">Conta</TableHead>
          <TableHead className="text-right">Valor</TableHead>
          <TableHead className={stickyActionHead}>Acoes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((transaction) => (
          <TableRow key={transaction.id}>
            <TableCell>{shortDate(transaction.dueDate)}</TableCell>
            <TableCell>
              <strong className="font-medium">{transaction.description}</strong>
              {transaction.installmentNumber && transaction.totalInstallments ? (
                <small className="mt-0.5 block text-xs text-muted-foreground">
                  Parcela {transaction.installmentNumber}/{transaction.totalInstallments}
                </small>
              ) : null}
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">{transaction.category ? categoryLabel(transaction.category) : "-"}</TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">{transaction.account?.name ?? "-"}</TableCell>
            <TableCell className="text-right">
              <Money tone={kind === "payable" ? "negative" : "positive"} value={currency(toNumber(transaction.amount))} />
            </TableCell>
            <TableCell className={stickyActionCell}>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <PayableReceivableDialog
                  accounts={accounts}
                  categories={categories}
                  creditCards={creditCards}
                  debts={debts}
                  transaction={transaction}
                />
                <MarkPaidDialog id={transaction.id} kind={kind} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function MarkPaidDialog({ id, kind }: { id: string; kind: "payable" | "receivable" }) {
  const isPayable = kind === "payable";

  return (
    <FormDialog
      trigger={<Button size="sm">{isPayable ? "Pagar" : "Receber"}</Button>}
      title={isPayable ? "Marcar como pago" : "Marcar como recebido"}
      description="Informe a data para atualizar o saldo da conta vinculada."
      className="sm:max-w-md"
    >
      <form action={markTransactionPaid}>
        <input type="hidden" name="id" value={id} />
        <FormGrid>
          <Field className="sm:col-span-2">{isPayable ? "Data do pagamento" : "Data do recebimento"}
            <Input name="paidAt" type="date" required defaultValue={dateInputValue(new Date())} />
          </Field>
          <FormActions submitLabel={isPayable ? "Confirmar pagamento" : "Confirmar recebimento"} />
        </FormGrid>
      </form>
    </FormDialog>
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
  if (!transactions.length) {
    return <EmptyState>{kind === "payable" ? "Nenhuma conta paga recentemente." : "Nenhuma conta recebida recentemente."}</EmptyState>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Pagamento</TableHead>
          <TableHead>Descricao</TableHead>
          <TableHead className="hidden sm:table-cell">Conta</TableHead>
          <TableHead className="text-right">Valor</TableHead>
          <TableHead className={stickyActionHead}>Acoes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((transaction) => (
          <TableRow key={transaction.id}>
            <TableCell>{shortDate(transaction.paidAt)}</TableCell>
            <TableCell><strong className="font-medium">{transaction.description}</strong></TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">{transaction.account?.name ?? "-"}</TableCell>
            <TableCell className="text-right">
              <Money tone={kind === "payable" ? "negative" : "positive"} value={currency(toNumber(transaction.amount))} />
            </TableCell>
            <TableCell className={stickyActionCell}>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <PayableReceivableDialog
                  accounts={accounts}
                  categories={categories}
                  creditCards={creditCards}
                  debts={debts}
                  transaction={transaction}
                />
                <form action={markTransactionOpen}>
                  <input type="hidden" name="id" value={transaction.id} />
                  <Button variant="secondary" size="sm">Reabrir</Button>
                </form>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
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
    <FormDialog
      trigger={<Button variant="outline" size="sm">Editar</Button>}
      title={transaction.description}
      description={description}
    >
      <form action={updateTransaction}>
        <input type="hidden" name="id" value={transaction.id} />
        <FormGrid>
          <TransactionFields
            accounts={accounts}
            categories={categories}
            creditCards={creditCards}
            debts={debts}
            transaction={transaction}
          />
          <FormActions submitLabel="Salvar lancamento" />
        </FormGrid>
      </form>
      {showDelete ? (
        <div className="flex justify-end border-t pt-4">
          <DeleteForm action={deleteTransaction} id={transaction.id} label="Excluir lancamento" />
        </div>
      ) : null}
    </FormDialog>
  );
}

function RecurringFields({
  accounts,
  categories,
  creditCards,
  debts,
  entry
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
  entry?: RecurringEntry;
}) {
  return (
    <>
      <Field>Descricao<Input name="description" required defaultValue={entry?.description} /></Field>
      <Field>Tipo<SelectField name="type" items={[["EXPENSE", "Pagamento"], ["INCOME", "Recebimento"]]} defaultValue={entry?.type} /></Field>
      <Field>Valor<Input name="amount" type="number" step="0.01" required defaultValue={entry ? toNumber(entry.amount) : undefined} /></Field>
      <Field>Frequencia<SelectField name="frequency" items={recurrenceFrequencies} defaultValue={entry?.frequency} /></Field>
      <Field>Proximo vencimento<Input name="nextDueDate" type="date" required defaultValue={entry ? dateInputValue(entry.nextDueDate) : undefined} /></Field>
      <Field>Conta<SelectField name="accountId" items={accounts.map((account) => [account.id, account.name])} includeBlank defaultValue={entry?.accountId} /></Field>
      <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories)} includeBlank defaultValue={entry?.categoryId} /></Field>
      <Field>Cartao<SelectField name="creditCardId" items={creditCards.map((card) => [card.id, card.name])} includeBlank defaultValue={entry?.creditCardId} /></Field>
      <Field>Divida<SelectField name="debtId" items={debts.map((debt) => [debt.id, debt.description])} includeBlank defaultValue={entry?.debtId} /></Field>
      <Field className="sm:col-span-2">Notas<Textarea name="notes" defaultValue={entry?.notes ?? ""} /></Field>
      <Field className="flex min-h-9 items-center gap-2 self-end sm:col-span-2">
        <Checkbox name="active" defaultChecked={entry?.active ?? true} /> Ativo
      </Field>
    </>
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
      <FormGrid>
        <RecurringFields accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} />
        <FormActions submitLabel="Criar recorrente" />
      </FormGrid>
    </form>
  );
}

export function RecurringCreateDialog({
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
    <FormDialog
      trigger={<Button><Plus size={16} /> Novo recorrente</Button>}
      title="Novo recorrente"
      description="Cadastre um pagamento ou recebimento que se repete."
    >
      <RecurringEntryForm accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} />
    </FormDialog>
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
  if (!entries.length) return <EmptyState>Nenhum recorrente cadastrado.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Descricao</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead className="hidden md:table-cell">Frequencia</TableHead>
          <TableHead>Proximo</TableHead>
          <TableHead className="hidden sm:table-cell">Status</TableHead>
          <TableHead className="text-right">Valor</TableHead>
          <TableHead className={stickyActionHead}>Acoes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((entry) => (
          <TableRow key={entry.id}>
            <TableCell><strong className="font-medium">{entry.description}</strong></TableCell>
            <TableCell><TypeBadge type={entry.type} /></TableCell>
            <TableCell className="hidden md:table-cell">{optionLabel(recurrenceFrequencies, entry.frequency)}</TableCell>
            <TableCell>{shortDate(entry.nextDueDate)}</TableCell>
            <TableCell className="hidden sm:table-cell">
              <StatusBadge tone={entry.active ? "positive" : "neutral"}>{entry.active ? "Ativo" : "Inativo"}</StatusBadge>
            </TableCell>
            <TableCell className="text-right">
              <Money tone={entry.type === "EXPENSE" ? "negative" : "positive"} value={currency(toNumber(entry.amount))} />
            </TableCell>
            <TableCell className={stickyActionCell}>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <form action={generateRecurringTransaction}>
                  <input type="hidden" name="id" value={entry.id} />
                  <Button size="sm" variant="secondary">Gerar</Button>
                </form>
                <RecurringEditDialog
                  accounts={accounts}
                  categories={categories}
                  creditCards={creditCards}
                  debts={debts}
                  entry={entry}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function RecurringEditDialog({
  accounts,
  categories,
  creditCards,
  debts,
  entry
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
  entry: RecurringEntry;
}) {
  return (
    <FormDialog
      trigger={<Button size="sm" variant="outline">Editar</Button>}
      title={entry.description}
      description="Atualize a recorrencia ou exclua o cadastro."
    >
      <form action={updateRecurringEntry}>
        <input type="hidden" name="id" value={entry.id} />
        <FormGrid>
          <RecurringFields accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} entry={entry} />
          <FormActions submitLabel="Salvar recorrente" />
        </FormGrid>
      </form>
      <div className="flex justify-end border-t pt-4">
        <DeleteForm action={deleteRecurringEntry} id={entry.id} label="Excluir recorrente" />
      </div>
    </FormDialog>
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
      <FormGrid>
        <Field>Descricao<Input name="description" required placeholder="Notebook, viagem, curso..." /></Field>
        <Field>Cartao<SelectField name="creditCardId" items={cards.map((card) => [card.id, card.name])} /></Field>
        <Field>Valor total<Input name="totalAmount" type="number" step="0.01" required /></Field>
        <Field>Parcelas<Input name="installments" type="number" min="2" max="60" required defaultValue="2" /></Field>
        <Field>Primeiro vencimento<Input name="firstDueDate" type="date" required /></Field>
        <Field>Primeira competencia<Input name="firstCompetenceDate" type="date" /></Field>
        <Field>Categoria<SelectField name="categoryId" items={categoryOptions(categories.filter((category) => category.type === "EXPENSE"))} includeBlank /></Field>
        <Field className="sm:col-span-2">Notas<Textarea name="notes" placeholder="Observacoes da compra" /></Field>
        <FormActions submitLabel="Lancar compra parcelada" />
      </FormGrid>
    </form>
  );
}

export function InstallmentPurchaseDialog({
  cards,
  categories
}: {
  cards: CreditCard[];
  categories: Category[];
}) {
  return (
    <FormDialog
      trigger={<Button><Plus size={16} /> Nova compra parcelada</Button>}
      title="Nova compra parcelada"
      description="Gere automaticamente as parcelas futuras no fluxo de caixa."
    >
      <InstallmentPurchaseForm cards={cards} categories={categories} />
    </FormDialog>
  );
}

export function AssetsManager({ assets }: { assets: Asset[] }) {
  if (!assets.length) return <EmptyState>Nenhum bem cadastrado.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Bem</TableHead>
          <TableHead className="hidden sm:table-cell">Tipo</TableHead>
          <TableHead className="hidden md:table-cell">Aquisicao</TableHead>
          <TableHead className="text-right">Valor atual</TableHead>
          <TableHead className={stickyActionHead}>Acoes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.map((asset) => (
          <TableRow key={asset.id}>
            <TableCell><strong className="font-medium">{asset.name}</strong></TableCell>
            <TableCell className="hidden sm:table-cell">{optionLabel(assetTypes, asset.type)}</TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">{shortDate(asset.acquiredAt)}</TableCell>
            <TableCell className="text-right"><Money value={currency(toNumber(asset.currentValue))} /></TableCell>
            <TableCell className={stickyActionCell}><AssetEditDialog asset={asset} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function AssetFields({ asset }: { asset?: Asset }) {
  return (
    <>
      <Field>Nome<Input name="name" required placeholder="Imovel, investimento..." defaultValue={asset?.name} /></Field>
      <Field>Tipo<SelectField name="type" items={assetTypes} defaultValue={asset?.type} /></Field>
      <Field>Valor de aquisicao<Input name="acquisitionValue" type="number" step="0.01" required defaultValue={asset ? toNumber(asset.acquisitionValue) : undefined} /></Field>
      <Field>Valor atual<Input name="currentValue" type="number" step="0.01" required defaultValue={asset ? toNumber(asset.currentValue) : undefined} /></Field>
      <Field>Aquisicao<Input name="acquiredAt" type="date" defaultValue={asset ? dateInputValue(asset.acquiredAt) : undefined} /></Field>
      <Field>Notas<Input name="notes" placeholder="Opcional" defaultValue={asset?.notes ?? ""} /></Field>
    </>
  );
}

export function NewAssetForm() {
  return (
    <form action={createAsset}>
      <FormGrid>
        <AssetFields />
        <FormActions submitLabel="Adicionar bem" />
      </FormGrid>
    </form>
  );
}

export function AssetCreateDialog() {
  return (
    <FormDialog
      trigger={<Button><Plus size={16} /> Novo bem</Button>}
      title="Novo bem ou direito"
      description="Cadastre um ativo que compoe o patrimonio."
    >
      <NewAssetForm />
    </FormDialog>
  );
}

function AssetEditDialog({ asset }: { asset: Asset }) {
  return (
    <FormDialog
      trigger={<Button size="sm" variant="outline">Editar</Button>}
      title={asset.name}
      description="Atualize os dados do bem ou exclua o cadastro."
    >
      <form action={updateAsset}>
        <input type="hidden" name="id" value={asset.id} />
        <FormGrid>
          <AssetFields asset={asset} />
          <FormActions submitLabel="Salvar bem" />
        </FormGrid>
      </form>
      <div className="flex justify-end border-t pt-4">
        <DeleteForm action={deleteAsset} id={asset.id} label="Excluir bem" />
      </div>
    </FormDialog>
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
  if (!debts.length) return <EmptyState>Nenhuma divida cadastrada.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Divida</TableHead>
          <TableHead className="hidden md:table-cell">Credor</TableHead>
          <TableHead className="hidden sm:table-cell">Status</TableHead>
          <TableHead className="hidden lg:table-cell">Vencimento</TableHead>
          <TableHead className="text-right">Saldo devedor</TableHead>
          <TableHead className={stickyActionHead}>Acoes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {debts.map((debt) => (
          <TableRow key={debt.id}>
            <TableCell>
              <span className="flex items-center gap-2">
                <BrandLogo name={debt.creditor} />
                <span>
                  <strong className="font-medium">{debt.description}</strong>
                  <small className="mt-0.5 block text-xs text-muted-foreground">
                    {optionLabel(financingTypes, debt.financingType)}
                  </small>
                </span>
              </span>
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">
              <BrandLabel name={debt.creditor} />
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              <StatusBadge tone={debt.status === "PAID" ? "positive" : debt.status === "RENEGOTIATING" ? "warning" : "neutral"}>
                {optionLabel(debtStatuses, debt.status)}
              </StatusBadge>
            </TableCell>
            <TableCell className="hidden lg:table-cell">{shortDate(debt.dueDate)}</TableCell>
            <TableCell className="text-right">
              <Money tone="negative" value={currency(toNumber(debt.outstandingAmount))} />
            </TableCell>
            <TableCell className={stickyActionCell}>
              <DebtEditDialog accounts={accounts} categories={categories} debt={debt} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function DebtFields({ debt }: { debt?: Debt }) {
  return (
    <>
      <Field>Credor<BrandPicker name="creditor" kind="creditor" required defaultValue={debt?.creditor} customLabel="Outro credor" emptyLabel="Selecionar" /></Field>
      <Field>Descricao<Input name="description" required placeholder="Financiamento" defaultValue={debt?.description} /></Field>
      <Field>Tipo de financiamento<SelectField name="financingType" items={financingTypes} includeBlank defaultValue={debt?.financingType} /></Field>
      <Field>Valor original<Input name="originalAmount" type="number" step="0.01" required defaultValue={debt ? toNumber(debt.originalAmount) : undefined} /></Field>
      <Field>Saldo devedor<Input name="outstandingAmount" type="number" step="0.01" required defaultValue={debt ? toNumber(debt.outstandingAmount) : undefined} /></Field>
      <Field>Taxa % a.a.<Input name="interestRate" type="number" step="0.001" defaultValue={debt?.interestRate ? toNumber(debt.interestRate) : ""} /></Field>
      <Field>Vencimento<Input name="dueDate" type="date" defaultValue={debt ? dateInputValue(debt.dueDate) : undefined} /></Field>
      <Field>Status<SelectField name="status" items={debtStatuses} defaultValue={debt?.status} /></Field>
    </>
  );
}

function DebtEditDialog({
  accounts,
  categories,
  debt
}: {
  accounts: Account[];
  categories: Category[];
  debt: DebtWithTransactions;
}) {
  return (
    <FormDialog
      className="sm:max-w-3xl"
      trigger={<Button size="sm" variant="outline">Gerenciar</Button>}
      title={debt.description}
      description={`${debt.creditor} · ${optionLabel(financingTypes, debt.financingType)}`}
    >
      <form action={updateDebt}>
        <input type="hidden" name="id" value={debt.id} />
        <FormGrid>
          <DebtFields debt={debt} />
          <FormActions submitLabel="Salvar divida" />
        </FormGrid>
      </form>
      <div className="grid gap-3 border-t pt-4">
        <div>
          <h3 className="text-sm font-medium">Gerar parcelas</h3>
          <p className="text-sm text-muted-foreground">
            Para SAC e Price, o sistema usa o saldo devedor e a taxa anual da divida.
            No tipo personalizado, usa os valores manuais abaixo.
          </p>
        </div>
        <DebtInstallmentsForm
          accounts={accounts}
          categories={categories}
          debts={[debt]}
          existingInstallmentsCount={debt.transactions.filter((transaction) => transaction.installmentGroupId).length}
          selectedDebtId={debt.id}
        />
      </div>
      <div className="grid gap-3 border-t pt-4">
        <h3 className="text-sm font-medium">Parcelas associadas</h3>
        <DebtInstallmentsTable debtId={debt.id} transactions={debt.transactions} />
      </div>
      <div className="flex justify-end border-t pt-4">
        <DeleteForm action={deleteDebt} id={debt.id} label="Excluir divida" />
      </div>
    </FormDialog>
  );
}

function DebtInstallmentsTable({ debtId, transactions }: { debtId: string; transactions: Transaction[] }) {
  if (!transactions.length) return <EmptyState>Nenhuma parcela gerada para esta divida.</EmptyState>;

  return (
    <form action={deleteDebtInstallments} className="block">
      <input type="hidden" name="debtId" value={debtId} />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10 text-center"><SelectInstallmentsCheckbox /></TableHead>
            <TableHead>Situacao</TableHead>
            <TableHead>Vencimento</TableHead>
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
          {transactions.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell className="w-10 text-center">
                <input
                  aria-label={`Selecionar parcela ${transaction.installmentNumber ?? ""}`}
                  className="size-4 rounded-sm border accent-primary"
                  name="transactionIds"
                  type="checkbox"
                  value={transaction.id}
                />
              </TableCell>
              <TableCell>
                <StatusBadge tone={transaction.paidAt ? "positive" : "warning"}>
                  {transaction.paidAt ? "Pago" : "A vencer"}
                </StatusBadge>
              </TableCell>
              <TableCell>{shortDate(transaction.dueDate)}</TableCell>
              <TableCell>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TableCell>
              <TableCell>{transaction.amortizationAmount ? currency(toNumber(transaction.amortizationAmount)) : "-"}</TableCell>
              <TableCell>{transaction.interestAmount ? currency(toNumber(transaction.interestAmount)) : "-"}</TableCell>
              <TableCell>{transaction.insuranceAmount ? currency(toNumber(transaction.insuranceAmount)) : "-"}</TableCell>
              <TableCell>{transaction.feeAmount ? currency(toNumber(transaction.feeAmount)) : "-"}</TableCell>
              <TableCell>{transaction.monetaryCorrectionAmount ? `${transaction.monetaryCorrectionIndex ?? "-"} ${currency(toNumber(transaction.monetaryCorrectionAmount))}` : "-"}</TableCell>
              <TableCell className="text-right"><Money tone="negative" value={currency(toNumber(transaction.amount))} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="mt-3 flex justify-end">
        <Button variant="destructive"><Trash2 size={16} /> Excluir selecionadas</Button>
      </div>
    </form>
  );
}

export function NewDebtForm() {
  return (
    <form action={createDebt}>
      <FormGrid>
        <DebtFields />
        <FormActions submitLabel="Adicionar divida" />
      </FormGrid>
    </form>
  );
}

export function DebtCreateDialog() {
  return (
    <FormDialog
      trigger={<Button><Plus size={16} /> Nova divida</Button>}
      title="Nova divida"
      description="Cadastre credor, saldo devedor e condicoes do financiamento."
    >
      <NewDebtForm />
    </FormDialog>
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
      <div className="rounded-lg border bg-muted p-3 text-sm text-muted-foreground">
        Esta divida ja possui {existingInstallmentsCount} parcela{existingInstallmentsCount === 1 ? "" : "s"} gerada{existingInstallmentsCount === 1 ? "" : "s"}.
        Para evitar sobreposicao, edite ou exclua as parcelas existentes antes de gerar uma nova grade.
      </div>
    );
  }

  return (
    <form action={createDebtInstallments}>
      <FormGrid>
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
          <div className="rounded-xl border border-border/80 bg-muted/50 p-3 text-sm text-muted-foreground sm:col-span-2">
            Metodo atual: {optionLabel(financingTypes, selectedDebt.financingType)}.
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
        <Field className="sm:col-span-2">Notas<Textarea name="notes" placeholder="Observacoes sobre a grade de parcelas" /></Field>
        <div className="sm:col-span-2">
          <Button><Plus size={16} /> Gerar parcelas no fluxo</Button>
        </div>
      </FormGrid>
    </form>
  );
}
