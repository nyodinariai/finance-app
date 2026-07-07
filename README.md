# FinanceApp

Aplicativo de gestao de financas pessoais com Next.js, Prisma e Postgres via Docker.

## Rodando localmente

1. Instale as dependencias:

```bash
npm install
```

2. Suba o banco:

```bash
docker compose up -d
```

Se seu ambiente usa o binario legado do Compose:

```bash
docker-compose up -d
```

3. Crie as tabelas e carregue dados iniciais:

```bash
npm run prisma:migrate -- --name init
npm run prisma:seed
```

4. Inicie o app:

```bash
npm run dev
```

Abra `http://localhost:3000`.
