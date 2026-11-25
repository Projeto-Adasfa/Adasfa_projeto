# ADAFA API

API REST do sistema de gestão de adoções da ONG ADAFA.

Stack: **Node.js + Express + TypeScript + Prisma + PostgreSQL**.

## Requisitos

- Node.js 20+ (recomendado 22 LTS)
- Docker (PostgreSQL local)

## Configuração

```bash
cp .env.example .env
# edite JWT_SECRET e SEED_ADMIN_PASSWORD

docker compose up -d
npm install
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Fotos ficam em `uploads/animals/` e são servidas em `/uploads/...`.

API: `http://localhost:3333`  
Swagger: `http://localhost:3333/api-docs`  
Health: `http://localhost:3333/health`

Em produção, o Swagger fica desativado se `ENABLE_SWAGGER` não for definido. Configure `TRUST_PROXY_HOPS` com o número de proxies confiáveis (por exemplo, `1` atrás de um único proxy reverso); deixe `0` quando a API recebe conexões diretamente.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Desenvolvimento com reload |
| `npm run build` | Compila TypeScript |
| `npm start` | Executa build |
| `npm run lint` | ESLint |
| `npm test` | Vitest (usa `DATABASE_URL_TEST`) |
| `npm run prisma:migrate` | Migrations em desenvolvimento |
| `npm run prisma:seed` | Seed idempotente do admin |
| `ALLOW_DEMO_SEED=true npm run prisma:seed:demo` | Dados demonstrativos (somente banco com sufixo `_demo` ou `_test`) |

## Autenticação

- `POST /api/v1/auth/login` → JWT Bearer (expiração padrão `1h`)
- Contas inativas não autenticam
- Logout no MVP: descartar o token no cliente (sem blacklist)
- Não há registro público de usuários; admin é criado via seed

## Papéis

- **voluntario**: CRUD de animais/fotos, dashboard
- **admin**: tudo do voluntário + solicitações, adoções, usuários e settings

## WhatsApp (MVP)

O endpoint público de solicitação grava o pedido e devolve `whatsappUrl` (`wa.me`).  
A API **não envia** mensagem automaticamente e **não confirma** envio.  
A coluna `whatsapp_sent_status` foi omitida propositalmente.

## LGPD

Dados pessoais de candidatos são restritos a administradores.  
A ONG deve publicar aviso de privacidade e política de retenção/exclusão próprios.

## Auditoria administrativa

Alterações em Pix, WhatsApp e permissões, além de aprovações e rejeições de pedidos, geram registros com o identificador do responsável, a ação e os campos alterados. Os valores de Pix/WhatsApp, senhas, tokens e dados preenchidos por candidatos não são copiados para esses registros nem para logs de requisições. O prazo e o processo de retenção/exclusão dos registros de auditoria seguem pendentes de decisão da ONG; veja `DECISOES.md`.

## Exemplos curl

```bash
# Login
curl -s -X POST http://localhost:3333/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"YOUR_PASSWORD"}'

# Listar animais disponíveis
curl -s 'http://localhost:3333/api/v1/animals?status=available&page=1&limit=12'

# Criar solicitação
curl -s -X POST http://localhost:3333/api/v1/adoption-requests \
  -H 'Content-Type: application/json' \
  -d '{
    "animalId":"UUID",
    "applicantName":"Maria Silva",
    "applicantWhatsapp":"71999998888",
    "applicantEmail":"maria@example.com",
    "city":"Salvador",
    "neighborhood":"Centro",
    "housingType":"apartment",
    "hasOtherPets":true,
    "agreedToTerms":true
  }'
```

## Deploy (preparação)

1. Provisionar PostgreSQL e definir `DATABASE_URL`
2. Definir `JWT_SECRET` forte, `FRONTEND_URL` e `PUBLIC_BASE_URL`
3. Garantir volume persistente para `UPLOAD_DIR` (padrão `uploads`)
4. `npm ci && npm run build && npx prisma migrate deploy`
5. Crie o administrador inicial uma única vez com `npm run prisma:seed` e uma senha forte fornecida pelo ambiente. O seed de demonstração nunca faz parte do deploy.
6. `npm start`
7. Swagger fica desabilitado por padrão em produção.
