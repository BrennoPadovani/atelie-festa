# Instruções de deploy — AteliêFesta (para o Brenno)

O projeto já está pronto e testado. Falta só colocar no ar e entregar. Siga **na ordem**; leva ~40 min.
Você vai criar 3 contas gratuitas (use o login do GitHub): **GitHub**, **Supabase**, **Render** e **Vercel**.

> Entrega: **05/12/2026 às 23h59**. Não deixe para a última hora: o primeiro deploy costuma exigir um ajuste.

---

## 0. Preparação

1. Extraia o ZIP. Dentro dele há a pasta `atelie-festa/` (com `backend/`, `frontend/`, `render.yaml`, `README.md`).
2. Se houver mais integrantes no grupo, **coloque o nome completo de todos** no `README.md`, linha `Autor`.

## 1. GitHub (repositório público)

1. Em github.com, crie um repositório **público** chamado `atelie-festa` (sem README, sem .gitignore).
2. Na pasta `atelie-festa/`, rode:
   ```bash
   git remote add origin https://github.com/SEU-USUARIO/atelie-festa.git
   git branch -M main
   git push -u origin main
   ```
   (Se a pasta não tiver o `.git`, rode antes `git init && git add . && git commit -m "AteliêFesta"`.)
3. Confira no site que `backend/`, `frontend/`, `render.yaml` e `README.md` aparecem.

## 2. Supabase (banco de dados)

1. Em supabase.com → **New project**. Nome: `ateliefesta`. Defina uma **senha do banco** e **guarde-a**. Região: *South America (São Paulo)*.
2. Aguarde o projeto ficar pronto e clique em **Connect** (topo da tela).
3. Escolha a aba **Session pooler** (porta **5432**). **Não use "Direct connection"**: ela só funciona por IPv6 e o Render gratuito não alcança.
4. Dessa tela anote:
   - **Host** (algo como `aws-0-sa-east-1.pooler.supabase.com`)
   - **User** (formato `postgres.xxxxxxxxxxxx`, com o ponto)
   - a senha que você definiu no passo 1
5. Monte a URL JDBC (troque o host pelo seu):
   ```
   jdbc:postgresql://aws-0-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require
   ```
   O usuário e a senha vão **separados**, em outras variáveis (próximo passo). Não precisa criar tabelas: a aplicação cria sozinha.

## 3. Render (backend)

1. Em render.com → **New → Blueprint** → conecte o GitHub e escolha o repositório `atelie-festa`. O Render lê o `render.yaml` sozinho.
2. Preencha as variáveis pedidas:

   | Variável | Valor |
   |---|---|
   | `SPRING_DATASOURCE_URL` | a URL JDBC do passo 2.5 |
   | `SPRING_DATASOURCE_USERNAME` | o usuário `postgres.xxxxxxxxxxxx` |
   | `SPRING_DATASOURCE_PASSWORD` | a senha do banco |
   | `CORS_ALLOWED_ORIGINS` | por enquanto `http://localhost:5173` (troca no passo 5) |

   `JWT_SECRET` é gerado automaticamente; `SEED_ENABLED` já vem `true` (cria o usuário e dados de exemplo).
3. Clique em **Apply** e aguarde o build (5–10 min na primeira vez; é o Docker compilando o Java).
4. Quando ficar **Live**, copie a URL (`https://ateliefesta-api-xxxx.onrender.com`) e teste no navegador:
   - `…/actuator/health` → deve mostrar `{"status":"UP"}`
   - `…/swagger-ui.html` → deve abrir o Swagger

> O plano gratuito "dorme" após ~15 min parado; a primeira chamada depois disso leva ~1 min. Antes de gravar o vídeo e antes da correção, abra a URL de `/actuator/health` para acordá-lo.

## 4. Vercel (frontend)

1. Em vercel.com → **Add New → Project** → importe o repositório `atelie-festa`.
2. Configure:
   - **Root Directory:** `frontend` (clique em *Edit* e selecione a pasta)
   - **Framework:** Vite (detectado automaticamente)
   - **Environment Variables:** `VITE_API_URL` = URL do Render, **sem barra no final** (ex.: `https://ateliefesta-api-xxxx.onrender.com`)
3. **Deploy**. Copie a URL final (`https://atelie-festa-xxxx.vercel.app`).

## 5. Liberar o CORS (obrigatório)

1. No Render → serviço `ateliefesta-api` → **Environment** → edite `CORS_ALLOWED_ORIGINS` para a URL da Vercel, **sem barra no final**:
   `https://atelie-festa-xxxx.vercel.app`
2. Salve; o Render reinicia sozinho (~1 min).

## 6. Testar em produção

Abra a URL da Vercel e confira:
- [ ] Login com `brenno@ateliefesta.com` / `123456` funciona (pode demorar ~1 min se o backend estava dormindo)
- [ ] Agenda mostra 4 festas de exemplo, ordenadas por data
- [ ] Criar cliente, criar agendamento, editar, avançar status, excluir
- [ ] Sinal maior que o total é recusado
- [ ] Copiar resumo para WhatsApp funciona
- [ ] Recarregar a página (F5) numa rota interna não dá 404
- [ ] Swagger do Render: **Authorize** com o token do `/auth/login` e testar uma rota protegida (bônus: JWT + Swagger no ar)

## 7. Fechar a entrega

1. No `README.md`, na tabela **Links**, troque os `PREENCHER` pelas URLs reais (Vercel, Render, Swagger) e pelo link do vídeo. Depois:
   ```bash
   git add README.md && git commit -m "docs: links de deploy" && git push
   ```
   (A Vercel e o Render reimplantam sozinhos.)
2. **Vídeo (5 a 7 min):** apresente-se com o nome completo, mostre o sistema **no ar**, o código (camadas do backend, JWT, Swagger) e cada requisito do trabalho. Envie ao Google Drive com acesso **"Qualquer pessoa com o link — Leitor"** ou ao YouTube como **Não listado**. Teste o link numa janela anônima.
3. Crie um arquivo `.txt` ou `.md` contendo **o link do GitHub e o link do vídeo** e envie na plataforma.

## 8. (Opcional) Colocar em uso real depois da correção

Para a correção, deixe tudo como está (o professor entra com `brenno@ateliefesta.com` / `123456` ou cria conta). Se alguém for **usar de verdade** com clientes reais, no Render → Environment:

| Variável | Valor |
|---|---|
| `REGISTRATION_ENABLED` | `false` (ninguém mais consegue criar conta) |
| `SEED_ENABLED` | `false` (sem dados e senha de demonstração) |
| `OWNER_EMAIL` / `OWNER_NOME` / `OWNER_SENHA` | e-mail, nome e senha da responsável (mín. 6 caracteres) |

Se o banco já tiver o usuário de demonstração, crie um banco/projeto Supabase novo (ou apague as linhas das tabelas `agendamentos`, `clientes` e `usuarios` no *Table Editor*) antes de reiniciar com essas variáveis.

## Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Render: `password authentication failed` | Usuário sem o `postgres.` na frente ou senha errada | Copie o usuário exatamente como mostrado em Connect → Session pooler |
| Render: `Network is unreachable` / timeout ao conectar | Usou "Direct connection" (IPv6) | Use a URL do **Session pooler** |
| Render: erro de SSL | Faltou `?sslmode=require` | Confira o final da URL |
| Render falha ao subir com erro de `JWT_SECRET` | Variável apagada | Gere outra (mín. 32 caracteres) no painel |
| Frontend: "Network Error" / erro de CORS no console | `CORS_ALLOWED_ORIGINS` diferente da URL da Vercel (barra final ou `http`) | Passo 5, exatamente igual, sem `/` |
| Frontend chama `localhost:8080` | `VITE_API_URL` não estava definida **no build** | Defina na Vercel e faça **Redeploy** |
| Login demora ou dá erro logo após abrir | Backend dormindo (plano gratuito) | Aguarde ~1 min e tente de novo |
| 404 ao recarregar uma página na Vercel | Root Directory incorreto | Deve ser `frontend` (o `vercel.json` já cuida das rotas) |

Dica: este arquivo pode ser apagado do repositório depois do deploy (`git rm INSTRUCOES_DEPLOY_BRENNO.md`).
