# Setup local e homologação

[Voltar ao README](../README.md) · [Operação](operacao.md) · [Deploy](deploy.md)

## Escolha o ambiente

| Objetivo | Ambiente |
| --- | --- |
| Abrir a interface e simular pedidos e reservas | Node.js 22 + npm, sem variáveis do Supabase |
| Exercitar o QR, os painéis e a conta ao vivo | Supabase CLI com Docker ou projeto Supabase dedicado a testes |
| Conferir a publicação | Ambiente de homologação antes de apontar para produção |

### Demo, sem Supabase

```bash
npm ci
npm run dev
```

Abra o endereço do Vite. Em `/cardapio` é possível editar itens e simular o checkout, sem acionar a cozinha. Em `/menu#reservations`, a simulação de reserva não envia nem armazena os dados do formulário. Se já existe um `.env.local` neste checkout, confirme que nenhuma das variáveis do Supabase está sendo herdada do ambiente antes de testar a demo.

### Ambiente integrado

1. Instale as dependências com `npm ci` e inicie o Docker.
2. Execute `npm run db:start`. A CLI sobe os serviços locais e usa [supabase/config.toml](../supabase/config.toml), migrations e seed. O seed inclui mesas e contas de teste.
3. Crie `.env.local` com o endereço e a chave **pública** impressos pela CLI:

   ```dotenv
   VITE_SUPABASE_URL=http://127.0.0.1:54321
   VITE_SUPABASE_ANON_KEY=<chave pública local>
   ```

4. Rode `npm run dev`. Reinicie o Vite se editar as variáveis.
5. Para encerrar os serviços, execute `npm run db:stop`.

Se usar Supabase hospedado, use um projeto descartável separado, aplique as migrations, configure o login anônimo e cadastre os usuários de teste com vínculo em `staff_members`. **Não use dados reais, credenciais de produção ou a chave de serviço no navegador.**

| E-mail do seed local | Papel |
| --- | --- |
| `admin@bellacucina.local` | `admin` |
| `garcom@bellacucina.local` | `waiter` |
| `cozinha@bellacucina.local` | `kitchen` |

A senha de demonstração está no [gerador do seed](../scripts/generate-seed.mjs). Não a reutilize em hospedagem. Após alterar o [cardápio de referência](../src/data/italian-menu.ts), regenere com `npm run db:seed:generate`. Para reaplicar migrations e seed, `npm run db:reset` **recria o banco local e apaga os dados locais**.

## Testar o fluxo de ponta a ponta

Em ambiente descartável, use dois perfis isolados de cliente (duas abas da mesma janela privada compartilham a sessão de login) e um terceiro perfil para a equipe. Consulte um token de teste no SQL Editor:

```sql
select number, qr_token
from restaurant_tables
where active
order by number::int
limit 3;
```

| Etapa | Ação | O que observar |
| --- | --- | --- |
| 1. Entrada | Dois clientes abrem `/cardapio?token=<token-de-teste>` com o mesmo QR | Cada navegador entra com uma identidade anônima ao enviar o pedido |
| 2. Pedidos | Cada cliente pede o mesmo prato com nome e observação próprios | A conta mostra as duas linhas da mesma sessão, com quantidades e valores coerentes |
| 3. Preparo | Em `/garcom`, aprovar; em `/cozinha`, preparar e marcar pronto | Os pratos mantêm nome do convidado e observação; a conta atualiza sem recarregar |
| 4. Entrega | Em `/salao`, entregar os pratos e fechar a sessão | As telas refletem entrega e encerramento; o sistema não cobra pagamento |
| 5. Mesa seguinte | Em um novo perfil, reabrir o QR e enviar um pedido fictício | Apenas o novo pedido aparece na nova sessão |
| 6. Reserva | Em `/menu#reservations`, enviar dados fictícios para horário futuro válido | O banco recebe uma linha `pending`; a interface não promete vaga confirmada |
| 7. Falhas | Testar pedido sem QR e indisponibilidade do banco antes do envio | Mostrar o erro, manter o carrinho e não exibir sucesso demo |

No teste de falha de rede, se o erro vier **depois** de o servidor receber o pedido, confira a conta e a fila antes de reenviar. O formulário bloqueia clique duplo, mas o servidor ainda não garante deduplicação. Registre o ambiente, a revisão testada e os resultados na [issue de homologação #14](https://github.com/devthomaseduardo/bella-cucina/issues/14).

## Checagens automatizadas

```bash
npm run lint
npm test
npm run build
npm audit --audit-level=high
```

O build também roda a checagem de tipos. Os testes automatizados da aplicação verificam rotas, carrinho e regras de reserva, incluindo cenários com respostas simuladas. Eles não substituem os passos com Auth, banco e Realtime reais.
