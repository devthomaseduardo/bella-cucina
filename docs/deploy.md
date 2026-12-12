# Deploy

O front é uma SPA estática. O [vercel.json](../vercel.json) redireciona todas as rotas para `index.html`.

## Pipeline

| Evento | GitHub Actions | Vercel (integração GitHub) |
|--------|----------------|----------------------------|
| Pull request | CI: typecheck, lint, audit, testes, build | Preview se a integração estiver ativa |
| Push na `main` | CI → `supabase db push` (migrations) | Deploy de produção se a integração estiver ativa |

Arquivos: [.github/workflows/ci.yml](../.github/workflows/ci.yml), [.github/workflows/cd.yml](../.github/workflows/cd.yml) e [.github/workflows/codeql.yml](../.github/workflows/codeql.yml).

A `main` é protegida: o check **ci / Typecheck, lint, test, build** precisa passar antes do merge.

### Secrets das migrations

Em **Settings → Environments → production**, crie:

| Secret | Onde obter |
|--------|-----------|
| `SUPABASE_ACCESS_TOKEN` | Supabase → Account → Access Tokens |
| `SUPABASE_PROJECT_ID` | ID do projeto de produção |
| `SUPABASE_DB_PASSWORD` | Senha do banco de produção |

Se o token de acesso ou o ID do projeto estiver ausente, o job pode terminar verde com o aviso `Supabase secrets not set, skipping migrations.` Confira o log e a revisão aplicada no Supabase.

> A Vercel publica a produção em paralelo com as migrations. Quando uma mudança de front depender de uma migration nova, mescle primeiro a migration e só depois o front.

## Vercel

1. Importe o repositório na Vercel (framework: Vite, build `npm run build`, saída `dist`).
2. Configure as variáveis abaixo. Aponte **Preview** para o ambiente de teste e **Production** para produção:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_BASE_PATH=/`
3. Faça o deploy.

## Supabase de produção

- Use um projeto **separado** do de desenvolvimento.
- Aplique as migrations em ordem.
- Habilite o login anônimo para clientes com QR e mantenha contas da equipe sob provisionamento administrativo. Homologue as configurações de cadastro e a associação em `staff_members` antes de atender clientes.
- Em **Authentication → URL Configuration**, cadastre o domínio de produção.

## Checklist antes de ir ao ar

- [ ] Log do job mostra migrations aplicadas ou banco já atualizado, sem mensagem de skip
- [ ] Tipos regenerados quando o schema mudou
- [ ] Deploy da Vercel aponta para o commit esperado
- [ ] Cadastro público desativado e usuários da equipe criados
- [ ] QR codes impressos com o domínio de produção
- [ ] Fluxo de ponta a ponta testado ([setup-local.md](setup-local.md#testar-o-fluxo-de-ponta-a-ponta))
- [ ] Itens P0 do [milestone MVP v1](https://github.com/devthomaseduardo/bella-cucina/milestone/1) concluídos

Acompanhe a infraestrutura de produção na issue [#12](https://github.com/devthomaseduardo/bella-cucina/issues/12).
