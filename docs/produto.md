# Visão do produto

[Voltar ao README](../README.md) · [Entender a arquitetura](arquitetura.md)

## A ideia

Em um restaurante, a mesma informação passa por várias mãos: quem pediu, qual prato, com que observação, em que mesa e se já saiu. O Bella Cucina mantém essas informações no pedido para que o cliente, o garçom, a cozinha e o salão consigam acompanhar o mesmo atendimento.

A proposta é manter o celular na mesa para o que ajuda: consultar o cardápio, fazer o pedido e ver a conta. A preparação, a entrega e o fechamento continuam sob responsabilidade da equipe.

## Organograma funcional

Este mapa descreve responsabilidades no sistema, não cargos hierárquicos nem permissões técnicas. O salão tem uma tela própria, mas o banco não define um papel chamado `salon`. Para permissões, veja o [modelo de dados](banco-de-dados.md).

```mermaid
flowchart TB
    B["Bella Cucina"] --> CL["Experiência do cliente"]
    B --> OP["Operação do restaurante"]
    CL --> V["Visitante: consulta o site e solicita reserva"]
    CL --> M["Convidado da mesa: pede e acompanha a conta"]
    OP --> G["Garçom: acompanha e aprova pedidos"]
    OP --> C["Cozinha: prepara e sinaliza cada prato"]
    OP --> S["Salão: entrega os pratos e fecha a sessão"]
    OP --> A["Gerência: supervisiona pedidos e estados"]
```

## Um atendimento, duas pessoas, a mesma conta

Ana e Davi escaneiam o QR da mesa 7 em celulares diferentes. Ambos podem pedir a mesma massa, com observações diferentes. Os pedidos registram os convidados separadamente, mas entram na mesma sessão. A cozinha pode preparar e sinalizar os pratos individualmente. Quando o salão encerra a sessão, o próximo grupo usa o mesmo QR para começar sem os pedidos anteriores.

Uma pessoa que acessa o site de casa não entra nessa sessão. Se enviar o formulário de reserva, o restaurante recebe uma solicitação pendente sem indicação de vaga confirmada.

## O que existe e o que ainda falta

| Parte | Estado |
| --- | --- |
| Cardápio, carrinho e reserva em demo | Demonstráveis no navegador, sem envio real |
| Pedido por QR, conta e painéis da equipe | Implementados com Supabase; validar o fluxo integrado no [roteiro de homologação](setup-local.md#testar-o-fluxo-de-ponta-a-ponta) |
| Gestão e confirmação de reserva | Solicitação pendente já existe; painel e confirmação seguem na [issue #10](https://github.com/devthomaseduardo/bella-cucina/issues/10) |
| Pagamento e fechamento | Salão encerra sessão manualmente; o fluxo da conta segue na [issue #9](https://github.com/devthomaseduardo/bella-cucina/issues/9) |
| Uso por vários restaurantes no mesmo ambiente | Não faz parte do modelo documentado; o código atual tem um restaurante de referência |

**Critério para pilotar em um restaurante:** duas pessoas usam o mesmo QR sem misturar observações, a equipe vê o pedido e atualiza os pratos, e a mesa seguinte começa com a conta vazia. A aprovação do build, sozinha, não valida isso.
