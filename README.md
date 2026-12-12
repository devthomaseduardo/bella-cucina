# Bella Cucina

[![Verificações do repositório](https://github.com/devthomaseduardo/bella-cucina/actions/workflows/cd.yml/badge.svg)](https://github.com/devthomaseduardo/bella-cucina/actions/workflows/cd.yml)

**Cardápio digital e operação de restaurante, do QR da mesa à entrega do prato.** Cada pessoa pode montar seu pedido pelo celular. A equipe acompanha o preparo e a entrega em painéis próprios, e o salão encerra a sessão da mesa no fim do atendimento.

O Bella Cucina é o restaurante de demonstração, com interface pública em português, inglês e italiano. O projeto está em evolução para o [MVP v1](https://github.com/devthomaseduardo/bella-cucina/milestone/1).

## Como funciona

```mermaid
flowchart LR
    QR["QR da mesa"] --> P["Cliente envia o pedido"]
    P --> G["Garçom acompanha"]
    G --> C["Cozinha prepara"]
    C --> S["Salão entrega e encerra a mesa"]
    P -.-> A["Cliente acompanha a conta"]
    S -.-> A
```

A mesa física tem um QR fixo. A **sessão da mesa** é uma ocupação: várias pessoas podem participar dela, com itens identificados por convidado. Depois de fechar a sessão, o mesmo QR pode abrir uma conta nova. A reserva pelo site é um fluxo separado: registra uma **solicitação pendente**, sem confirmar uma mesa.

## Experimente localmente

Com Node.js 22 (a versão usada no CI):

```bash
git clone https://github.com/devthomaseduardo/bella-cucina.git
cd bella-cucina
npm ci
npm run dev
```

Abra o endereço mostrado pelo Vite. Sem Supabase configurado, você pode navegar no cardápio, testar o carrinho, simular pedidos e preencher uma reserva. **Nenhum pedido demo vai para a cozinha e nenhuma reserva demo é enviada.** Para usar QR real, Realtime e painéis da equipe, siga o [setup com Supabase](docs/setup-local.md).

## Onde cada pessoa trabalha

| Rota | Função |
| --- | --- |
| `/` | Escolha do idioma |
| `/menu` | Site do restaurante e formulário de reserva |
| `/cardapio` | Cardápio, carrinho e conta; para pedir com backend, entre pelo QR da mesa |
| `/garcom` | Fila de pedidos e leitura de QR de pedido |
| `/cozinha` | Fila por prato: preparar e marcar pronto |
| `/salao` | Entregar pratos prontos e fechar a sessão da mesa |
| `/admin` | Acompanhar pedidos e seus estados |

## Documentação

| Se você quer… | Leia |
| --- | --- |
| Entender a ideia, os papéis e o que entra no MVP | [Visão do produto](docs/produto.md) |
| Entender o código e seguir os fluxos de pedido e reserva | [Arquitetura](docs/arquitetura.md) |
| Ver o modelo de dados, as permissões e as funções SQL | [Banco de dados](docs/banco-de-dados.md) |
| Rodar localmente e testar do QR ao fechamento | [Setup e roteiro de validação](docs/setup-local.md) |
| Treinar a equipe para o serviço | [Operação do restaurante](docs/operacao.md) |
| Configurar ambientes e verificar uma publicação | [Deploy](docs/deploy.md) |
| Alterar a interface sem perder a identidade | [Guia de design](docs/design-system.md) e [modelo reutilizável](docs/templates/guia-de-design.md) |

O front-end usa React 18, TypeScript, React Router 7, Vite 6 e Tailwind. O Supabase reúne Postgres, autenticação e atualizações em tempo real. Não há servidor de aplicação próprio.

**Checagens:** `npm run lint`, `npm test` e `npm run build` (inclui checagem de tipos). Veja o [roteiro de validação](docs/setup-local.md#testar-o-fluxo-de-ponta-a-ponta) para os cenários com banco.

Autor: [Thomas Eduardo](https://thomaseduardo.com.br). O manifesto do projeto declara licença MIT.
