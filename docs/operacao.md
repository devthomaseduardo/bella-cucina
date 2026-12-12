# Guia de operação do restaurante

[Voltar ao README](../README.md) · [Organograma e visão do produto](produto.md) · [Roteiro de homologação](setup-local.md#testar-o-fluxo-de-ponta-a-ponta)

## Antes do serviço

1. Confira se o QR fixado em cada mesa abre o cardápio da mesa certa. Não troque QRs de lugar.
2. Abra os painéis nos dispositivos da equipe e confirme que cada conta tem acesso aos dados.
3. Tenha um modo de atendimento manual caso falte internet ou o painel fique indisponível.

| Setor | Painel | Responsabilidade |
| --- | --- | --- |
| Garçom | `/garcom` | Conferir pedidos e aprovar o que deve seguir para o preparo |
| Cozinha | `/cozinha` | Conferir quantidade e observações, preparar e marcar cada prato pronto |
| Salão | `/salao` | Entregar na mesa correta, marcar entregue e fechar a sessão no fim da visita |
| Gerência | `/admin` | Acompanhar a fila e os estados dos pedidos |

## Durante e depois do serviço

- **Cliente:** escaneia o QR, informa o nome, envia o pedido e acompanha a conta pelo celular. Pessoas da mesma mesa compartilham a sessão, com itens identificados por convidado.
- **Garçom e cozinha:** o garçom confere o pedido; a cozinha acompanha os itens. A lista da cozinha pode mostrar itens pendentes antes da aprovação, então alinhe com o garçom antes de preparar um pedido ainda não conferido.
- **Salão:** entregue os pratos prontos, confirme o pagamento fora do sistema e encerre em **Mesas abertas**. Se a sessão continuar aberta, o próximo grupo que escanear o QR poderá entrar na mesma conta.
- **Se houver dúvida no envio:** confira a fila e a conta antes de repetir o pedido. Um aviso de conexão não confirma se o banco chegou a gravá-lo.

## Reservas

A seção Reservas em `/menu` registra uma solicitação pendente quando o Supabase está configurado. Horário oferecido no formulário não é confirmação de vaga. O painel de gestão da equipe ainda não foi implementado ([issue #10](https://github.com/devthomaseduardo/bella-cucina/issues/10)).
