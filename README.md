# 🎉 AteliêFesta

Sistema full stack de **gestão de personalizados, kits festa e agenda de eventos**, inspirado na operação de um ateliê de festas (Duda Personalizados). Permite cadastrar clientes, agendar festas/encomendas com tema, aniversariante, itens personalizados e valores (sinal e saldo), acompanhar o status de produção e gerar um resumo pronto para enviar à cliente pelo WhatsApp.

- **Disciplina:** Frameworks Web II — Unilavras
- **Autor:** Brenno Lucas Padovani Salgado / Vinicius Lucas


## 🔗 Links

| O quê | Link |
|---|---|
| Aplicação (Vercel) | https://PREENCHER.vercel.app |
| API (Render) | https://PREENCHER.onrender.com |
| Swagger UI (deploy) | https://PREENCHER.onrender.com/swagger-ui.html |
| Vídeo de demonstração | PREENCHER (link do Drive/YouTube não listado) |

> ⏳ **Aviso:** o backend roda no plano gratuito do Render, que "dorme" após ~15 min sem uso. A **primeira requisição pode levar até ~1 minuto**; depois responde normalmente. Se o login demorar, aguarde.

**Acesso de demonstração:** `brenno@ateliefesta.com` / `123456` (ou crie uma conta em `/register`).

## 🧱 Stack

| Camada | Tecnologias |
|---|---|
| Frontend | React 19 (Vite), React Router, Axios, Tailwind CSS 4, Hooks + Context |
| Backend | Java 25, Spring Boot 4.2, Spring Web, Spring Data JPA (Hibernate), Bean Validation, Spring Security + **JWT** (jjwt), **Swagger/OpenAPI** (springdoc 3) |
| Banco | H2 em memória (dev) · PostgreSQL (produção — Supabase) |
| Deploy | Render (backend, Docker) · Vercel (frontend) · Supabase (Postgres) |

## ▶️ Como executar localmente

**Pré-requisitos:** Java 25, Node.js 20+ e npm. (Maven não precisa estar instalado: use o wrapper `./mvnw`.)

### 1. Backend (perfil `dev`: H2 em memória + dados de exemplo)
```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run   (ou: mvn spring-boot:run)
```
- API: http://localhost:8080 · Swagger: http://localhost:8080/swagger-ui.html
- Console H2: http://localhost:8080/h2-console (JDBC `jdbc:h2:mem:ateliefesta`, usuário `sa`, sem senha)

### 2. Frontend
```bash
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:8080
npm install
npm run dev                   # http://localhost:5173
```

### Testes
```bash
cd backend && ./mvnw test     # 19 testes de integração (JWT, CRUD, regras de negócio, ordenação)
cd frontend && npm run lint && npm run build
```

## ⚙️ Variáveis de ambiente

**Backend (produção)** — veja `backend/.env.example`

| Variável | Descrição |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` (já definido no Dockerfile) |
| `SPRING_DATASOURCE_URL` / `_USERNAME` / `_PASSWORD` | Postgres (Supabase, Session pooler), ex.: `jdbc:postgresql://<host>:5432/postgres?sslmode=require` |
| `JWT_SECRET` | Segredo HS256, mínimo 32 caracteres (obrigatório em prod) |
| `JWT_EXPIRATION_MINUTES` | Validade do token (padrão 120) |
| `CORS_ALLOWED_ORIGINS` | URL(s) do frontend, separadas por vírgula, sem `/` final |
| `SEED_ENABLED` | `true` cria usuário/clientes/festas de exemplo se o banco estiver vazio |
| `REGISTRATION_ENABLED` | `true` (padrão) permite cadastro público; `false` bloqueia `POST /auth/register` (403) e esconde "Cadastre-se" |
| `OWNER_EMAIL` / `OWNER_NOME` / `OWNER_SENHA` | (opcional) cria a conta da responsável na subida, se o e-mail não existir; com ela definida o seed de demonstração é ignorado |

**Frontend** — `frontend/.env.example`: `VITE_API_URL` (URL do backend, sem `/` final; lida **no build**).

## 🔐 API (resumo)

| Rota | Acesso |
|---|---|
| `POST /auth/register`, `POST /auth/login` | público (retornam `{ token, nome, email }`) |
| `GET /auth/config` | público (informa se o cadastro está aberto) |
| `GET/POST /api/clientes`, `GET/PUT/DELETE /api/clientes/{id}` | JWT |
| `GET/POST /api/agendamentos`, `GET/PUT/DELETE /api/agendamentos/{id}`, `PATCH /api/agendamentos/{id}/status` | JWT |
| `GET /api/agendamentos?status=&dataInicio=&dataFim=&busca=` | filtros opcionais; sempre ordenado por data e horário |
| `/swagger-ui.html`, `/v3/api-docs`, `/actuator/health` | público |

Envie `Authorization: Bearer <token>` nas rotas protegidas (no Swagger: botão **Authorize**).

## 🧠 Decisões de projeto
- **Excluir cliente com festas é bloqueado (409)** — sem `cascade` de remoção, para nunca apagar agendamentos sem querer.
- **Sinal ≤ total** é validado no backend (e espelhado no frontend); o **saldo** é calculado pelo backend.
- **Transição de status é livre** (sem máquina de estados); o botão "Avançar" segue o fluxo Agendado → Aguardando arte → Em produção → Pronto → Entregue.
- **Cadastro público sempre cria `ROLE_USER`** (o campo `role` é ignorado) e pode ser desligado por `REGISTRATION_ENABLED=false` para uso real, com a conta criada por `OWNER_*`.
- **Festas canceladas** ficam no histórico com status *Cancelado* (podem ser reabertas); excluir é a opção definitiva.
- **WhatsApp:** o botão abre a conversa com a cliente (`wa.me`) com o resumo já escrito; também é possível só copiar o texto.
- Respostas de erro padronizadas: `{ timestamp, status, error, message, fieldErrors }`.
- `ddl-auto=update` em produção (sem Flyway, por ser um projeto acadêmico).

## 📁 Estrutura
```
atelie-festa/
├── backend/    # Spring Boot (config, controller, dto, exception, model, repository, security, service) + Dockerfile
├── frontend/   # React (components, context, hooks, pages, services, utils) + vercel.json
├── render.yaml # Blueprint do Render
└── README.md
```

## 🚀 Deploy (resumo)
1. **Supabase:** criar projeto e usar a string do *Session pooler* como URL JDBC.
2. **Render:** *New → Blueprint* no repositório; preencher `SPRING_DATASOURCE_*` e `CORS_ALLOWED_ORIGINS`.
3. **Vercel:** importar o repositório com *Root Directory* `frontend` e `VITE_API_URL` = URL do Render.
4. Atualizar `CORS_ALLOWED_ORIGINS` no Render com a URL final da Vercel e fazer redeploy.
