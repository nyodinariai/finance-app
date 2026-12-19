# FinanceApp

Aplicativo de gestao de financas pessoais com Next.js, Prisma e SQLite.

## Rodando localmente

1. Instale as dependencias:

```bash
npm install
```

2. Copie o arquivo de ambiente:

```bash
cp .env.example .env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Crie as tabelas e carregue dados iniciais:

```bash
npm run prisma:migrate -- --name init
npm run prisma:seed
```

O arquivo do banco fica em `prisma/dev.db`.

4. Inicie o app:

```bash
npm run dev
```

Abra `http://localhost:3101`.

## Servidor com Portainer

No servidor, dentro da pasta `apps`:

```bash
git clone https://github.com/nyodinariai/finance-app.git
cd finance-app
docker compose up -d --build
```

No Portainer, a mesma stack pode ser criada com o arquivo `docker-compose.yml`. O banco SQLite fica no volume `financeapp_data`.

Com o Tailscale ligado, abra `http://100.108.57.102:3101`.
