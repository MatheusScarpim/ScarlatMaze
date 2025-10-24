# Sorri Comunidade

Plataforma comunitária para acompanhar o progresso de colaboradores da Sorri, com tabuleiros personalizados, avaliações por e-mail e experiência web moderna.

## ✨ Funcionalidades

- Cadastro de coordenadores e colaboradores
- Templates de tabuleiro configuráveis com etapas e prazos
- Criação automática de tabuleiros por colaborador
- Status de etapas (`pendente`, `em andamento`, `concluída`, `vencida`)
- Avaliações disparadas por e-mail com links rápidos (1 a 5 estrelas)
- Painel do coordenador com dashboards, gestão de templates, colaboradores, avaliações e SMTP
- Painel do colaborador com visualização do próprio tabuleiro
- Job automático (cron) verificando prazos de etapas que exigem avaliação

## 🧱 Stack

- **Monorepo:** pnpm workspaces
- **Backend:** Node.js, TypeScript, Express, Mongoose, Nodemailer, node-cron
- **Frontend:** Vue 3, TypeScript, Vite, Pinia, Vue Router, Tailwind CSS
- **Banco:** MongoDB
- **Infra:** Docker Compose (app + MongoDB)

## 📁 Estrutura

```
.
├─ apps/
│  ├─ backend/    # API, cron e serviços
│  └─ frontend/   # SPA Vue 3
├─ docker-compose.yml
├─ .env.example
└─ README.md
```

## 🚀 Ambiente local

1. **Requisitos**
   - Node.js >= 20
   - pnpm >= 8 (`corepack enable`)
   - MongoDB (local) ou Docker

2. **Instalação**

```bash
pnpm install
```

3. **Variáveis de ambiente**

Copie e ajuste:

```bash
cp .env.example .env
```

Atualize SMTP, `JWT_SECRET` e URLs conforme necessário.

4. **Rodar API**

```bash
pnpm --filter backend dev
```

5. **Rodar frontend**

```bash
pnpm --filter frontend dev
```

O frontend usa `VITE_API_URL` para chamar a API. Ajuste conforme sua porta.

## 🛳️ Com Docker

```bash
docker compose up --build
```

Serviços:

- API: http://localhost:4000
- Frontend: http://localhost:5173
- MongoDB: `localhost:27017`

## 🔐 Autenticação

- Fluxo via `POST /api/auth/login` (email + senha)
- Crie o primeiro coordenador com `POST /api/auth/register`
- Tokens JWT com validade configurável (`JWT_EXPIRES_IN_HOURS`)

## 📬 SMTP

- Configuração inicial via `.env`
- Painel do coordenador permite ajustar dinamicamente (persistência em MongoDB)
- E-mails renderizados com identidade Sorri e botões de avaliação 1–5

## 🧮 Jobs e avaliações

- `node-cron` executa a cada hora (`0 * * * *`)
- Busca etapas vencidas (`requiresEvaluation && deadlineAt < now && status pendente/em andamento`)
- Dispara e-mail ao coordenador e marca etapa como `vencida`
- Links `POST /public/evaluations/:token` salvam a avaliação e concluem a etapa

## 🎨 Identidade visual

- Gradiente oficial (`#E30613 → #F36C21 → #FDD400`)
- Fontes: Poppins, Nunito, Inter
- Componentes com bordas arredondadas (12px) e sombras suaves
- Status das etapas:
  - cinza: pendente
  - laranja: em andamento
  - amarelo: concluída
  - vermelho: vencida

## 🧪 Scripts úteis

Backend:

```bash
pnpm --filter backend lint    # ESLint
pnpm --filter backend build   # Compila para dist/
pnpm --filter backend start   # Usa dist/
```

Frontend:

```bash
pnpm --filter frontend lint
pnpm --filter frontend build
pnpm --filter frontend preview
```

## ✅ Próximos passos sugeridos

- Adicionar testes automatizados (Vitest no backend/frontend)
- Implementar convites de acesso para colaboradores
- Configurar pipelines CI/CD
- Habilitar i18n e acessibilidade adicional
