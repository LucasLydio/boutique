# Bella Così Boutique

Loja estática com funções serverless Netlify, TypeScript, Prisma/PostgreSQL e Supabase Auth, Realtime e Storage.

## Estrutura

```text
netlify/functions/     API serverless (V2): produtos, pedidos, chat e imagens
prisma/                Schema e histórico de migrations Prisma
public/pages/          Páginas da loja, login e painel
public/components/     Código do navegador e cliente Supabase
public/styles/         Estilos organizados por página/funcionalidade
public/images/product/ Imagens locais em <product-id>/main.webp
src/data/              Dados de seed tipados
src/server/            Cliente Prisma e autenticação compartilhados
```

## Configuração local

1. Use Node.js 22 e instale dependências com `npm install`.
2. Crie seu `.env` a partir de `.env.example` e informe uma URL PostgreSQL local em `DATABASE_URL`, além de `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ADMIN_EMAILS` e `SUPABASE_STORAGE_BUCKET`.
3. O comando de desenvolvimento gera `public/components/config.generated.js` a partir de `SUPABASE_URL` e `SUPABASE_ANON_KEY` do `.env`. Nunca coloque a service-role key no navegador.
4. Crie e aplique a migration local com `npm run migrate:dev`; opcionalmente carregue o catálogo com `npm run db:seed`.
5. Inicie o site com `npm run dev` e abra a URL indicada pelo Netlify CLI.

`migrate:dev` cria uma migration e a aplica ao banco indicado por `DATABASE_URL`. `migrate:prod` apenas aplica migrations já versionadas com `prisma migrate deploy`; defina a URL de produção no ambiente de execução antes de executar. Nenhum banco é criado automaticamente pelo projeto.

## Supabase

Crie um bucket público chamado `product-images` (ou configure `SUPABASE_STORAGE_BUCKET`). A função `POST /api/product-image` exige um usuário autorizado, aceita JPG/PNG/WebP até 5 MB e salva em `<product-id>/<uuid>.<ext>`. O service-role key fica somente no ambiente serverless. Cadastre as contas de consultoras no Supabase Auth, desative o cadastro público e inclua seus e-mails em `SUPABASE_ADMIN_EMAILS`. Depois da migration inicial, execute [supabase/realtime-rls.sql](supabase/realtime-rls.sql) no SQL Editor do Supabase e habilite `orders`, `chat_sessions` e `chat_messages` na publicação `supabase_realtime`. O Realtime do painel exige sessão autenticada e as policies impedem leitura anônima das tabelas com dados pessoais.

Em produção, defina `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_ADMIN_EMAILS`, `SUPABASE_SERVICE_ROLE_KEY` e `DATABASE_URL` nas variáveis do Netlify; `npm run build` gera a configuração pública. `DATABASE_URL` deve usar o pooler transacional do Supabase em ambientes serverless, com o parâmetro `pgbouncer=true` se requerido pela URL fornecida pelo Supabase. A chave service-role e a conexão de banco nunca devem ser variáveis públicas.

## Imagens

Para desenvolvimento, coloque cada arquivo em `public/images/product/<product-id>/main.webp`; os caminhos locais são usados primeiro e há fallback para as fotos de catálogo já usadas pelo projeto enquanto o arquivo local não existir. Em produção, use o endpoint de upload para Storage e a URL pública será salva no produto. Não versione credenciais nem arquivos `.env`.
