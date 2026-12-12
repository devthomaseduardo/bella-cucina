# Arquitetura e fluxos do Bella Cucina

[Voltar ao README](../README.md) · [Visão do produto](produto.md) · [Banco de dados](banco-de-dados.md)

## 1. Mapa técnico

A aplicação React roda no navegador. O front-end pode ser hospedado como arquivos estáticos, sem API intermediária própria. O SDK do Supabase conecta as telas ao Auth, ao Postgres e ao Realtime. A autorização é aplicada no banco por políticas de acesso por linha (RLS); o formulário de login e as rotas são interface, não barreira de dados.

```mermaid
flowchart LR
    U["Cliente: site e cardápio"] --> SPA
    E["Equipe: garçom, cozinha, salão e admin"] --> SPA
    subgraph WEB["Navegador"]
        SPA["SPA React: rotas, formulários e painéis"]
        SPA --> SDK["SDK supabase-js"]
        SPA -. "Modo demo" .-> LOCAL["Cardápio estático e dados locais"]
    end
    subgraph BACK["Supabase"]
        AUTH["Auth: anônimo ou e-mail e senha"]
        DB["Postgres: tabelas, RLS e funções SQL"]
        RT["Realtime: mudanças em pedidos, itens e sessões"]
        DB --> RT
    end
    SDK --> AUTH
    SDK --> DB
    RT --> SDK
```

| Onde mexer | Responsabilidade |
| --- | --- |
| [App.tsx](../src/App.tsx) | Rotas públicas e carregamento sob demanda dos painéis |
| [Menu](../src/components/menu) e [Carrinho](../src/components/cart) | Buscar/exibir pratos, editar itens, enviar pedido e acompanhar a conta |
| [Sessão da mesa](../src/lib/table-session.ts) | Ler o token do QR, autenticar o convidado e resolver a sessão |
| [Garçom](../src/components/waiter), [cozinha](../src/components/kitchen), [salão](../src/components/salon) e [admin](../src/components/admin) | Acompanhar e atualizar a operação |
| [Reservas](../src/lib/reservations.ts) | Validar formulário, interpretar o horário do restaurante e enviar a solicitação |
| [Idiomas](../src/i18n) e [dados do restaurante](../src/data) | Traduções e dados de referência |
| [Migrations](../supabase/migrations) | Schema, funções SQL, RLS e tabelas publicadas no Realtime |

## 2. Fluxograma do pedido

```mermaid
flowchart TD
    START["Cliente abre o cardápio e monta o carrinho"] --> MODE{"Supabase configurado?"}
    MODE -- "Não" --> DEMO["Simular no navegador e informar que a cozinha não recebeu"]
    MODE -- "Sim" --> QR{"QR da mesa informado?"}
    QR -- "Não" --> SCAN["Solicitar leitura do QR"]
    QR -- "Sim" --> JOIN["Autenticar como convidado e resolver a sessão da mesa"]
    JOIN --> ORDER["Chamar place_order: validar sessão e calcular preço no banco"]
    ORDER --> CONF{"Banco confirmou o ID?"}
    CONF -- "Não, ou houve erro" --> FAIL["Mostrar erro e manter o carrinho"]
    CONF -- "Sim" --> SENT["Exibir confirmação e limpar o carrinho"]
    JOIN -. "Se falhar" .-> FAIL
    SENT --> LIVE["Acompanhar os itens na conta da sessão"]
```

1. O QR abre `/cardapio?token=…`. O token é lembrado na aba. No envio, o cliente usa uma identidade anônima do Supabase e, quando necessário, chama `join_table_session_by_token`.
2. A sessão é da mesa; o convidado é a pessoa dentro dela. O navegador reaproveita a sessão armazenada quando ela ainda é válida para aquele token e nome.
3. `place_order` recebe sessão, convidado, pratos, quantidades e observações. Do lado do banco, verifica que a sessão está aberta e calcula os preços com base no cardápio. O valor exibido antes do envio é uma estimativa do front-end.
4. Com Supabase configurado, um erro de rede não vira um sucesso demo. O bloqueio contra clique duplo é do formulário: ainda não há garantia de deduplicação no servidor se a resposta se perder após a gravação.

## 3. Fluxo operacional e fechamento

```mermaid
sequenceDiagram
    actor G as Garçom
    actor C as Cozinha
    actor S as Salão
    participant DB as Supabase
    actor M as Cliente
    M->>DB: Envia pedido e itens pendentes
    DB-->>G: Atualiza fila de pedidos
    DB-->>C: Atualiza fila de itens
    G->>DB: Aprova pedido
    C->>DB: Marca itens em preparo ou prontos
    DB-->>S: Atualiza fila de pratos prontos
    S->>DB: Marca itens como entregues
    DB-->>M: Atualiza conta e estados
    S->>DB: Fecha sessão após pagamento externo
    DB-->>M: Sinaliza encerramento
```

A aprovação é a ação esperada do garçom no serviço. A consulta atual da cozinha inclui itens `pending` e `preparing`; portanto, a aprovação **não é uma trava técnica** para o item aparecer na cozinha. A ordem e a consistência das transições entre painéis precisam ser confirmadas na homologação. O estado de um prato é independente do estado geral do pedido.

A sessão pode ter `open`, `payment_pending` e `closed` no banco. Fechar a sessão no salão não processa pagamento. A sessão encerrada deixa de receber pedidos; uma nova ocupação usa a mesma mesa física com outra sessão.

## 4. Fluxograma de reservas

```mermaid
flowchart LR
    F["Visitante preenche o formulário"] --> V{"Dados e horário válidos?"}
    V -- "Não" --> ER["Corrigir dados ou escolher outro horário"]
    V -- "Sim" --> S{"Supabase configurado?"}
    S -- "Não" --> D["Avisar que a reserva é simulada; não enviar nem salvar os dados"]
    S -- "Sim" --> P["Inserir solicitação pendente no banco"]
    P --> R{"Gravação retornou sem erro?"}
    R -- "Não" --> T["Mostrar erro de envio"]
    R -- "Sim" --> W["Informar que a solicitação foi recebida"]
```

A interface valida dados, grupo de 1 a 20 pessoas e horário futuro dentro do funcionamento, no fuso `America/Sao_Paulo`. O horário é gravado como instante ISO. A lista de horários não consulta capacidade nem confirma disponibilidade. A tela de gestão segue na [issue #10](https://github.com/devthomaseduardo/bella-cucina/issues/10).

## 5. Decisões de engenharia

| Decisão | Por que existe | Limite atual |
| --- | --- | --- |
| Separar mesa, sessão e convidado | Reutilizar o QR, fechar uma ocupação e manter pedidos identificados | Não equivale a cobrança individual integrada |
| Calcular o pedido no banco | Usar o preço e a disponibilidade do cardápio no momento da gravação | A estimativa anterior ao envio pode divergir |
| Usar RLS com Auth | Restringir dados à sessão do convidado e ao vínculo da equipe | Ter uma tela por setor não significa que toda ação é restrita por setor no banco |
| Usar Realtime para sincronizar as telas | Atualizar pedidos, itens e sessões sem recarregar manualmente | A conexão e os estados precisam de teste em ambiente integrado |
| Manter demo explícita | Apresentar e testar a interface sem Supabase | Não representa uma operação real nem confirma entrega |

Para verificar essas decisões na prática, use [setup e homologação](setup-local.md#testar-o-fluxo-de-ponta-a-ponta).
