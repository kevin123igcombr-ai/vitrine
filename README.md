# Vitrine

Marketplace brasileiro em fase de MVP, com identidade premium monocromática (preto, branco e cinza), experiência responsiva e publicação estática no GitHub Pages.

## Entrega atual — demonstração web
- Catálogo de produtos ilustrativos com busca por produto, categoria e loja.
- Filtros por categoria e carrinho local com quantidade e total.
- Identificação visual de um posicionamento patrocinado de exemplo.
- Apresentação dos planos Gratuito (R$ 0/mês) e Premium (R$ 49,90/mês).
- Prévia de formulário de interesse de vendedor (não envia nem armazena dados).
- Explicação dos formatos de anúncios CPC, CPM e período fixo.
- Descrição das regras planejadas para moderação, limite de produtos, downgrade, comissão, pagamento e frete.
- Layout adaptado a desktop e celular.

## Configurações de produto definidas
- Brasil; lançamento web/PWA planejado.
- Vendedores podem solicitar cadastro; produtos passam por aprovação antes da publicação.
- Gratuito: até 10 produtos ativos, loja própria e painel básico.
- Premium: R$ 49,90/mês, produtos ilimitados, relatórios avançados e prioridade na busca orgânica.
- Produtos pendentes não contam no limite. No downgrade, os produtos são preservados e o vendedor escolhe até 10 ativos; os demais ficam pausados.
- Benefícios Premium permanecem até o fim do período pago após cancelamento; falha de pagamento prevê período de tolerância.
- Comissão configurável pelo administrador, aplicada por venda concluída conforme regra vigente no momento da venda.
- Compradores: Pix e cartão; parcelamento planejado de até 12 vezes, sujeito ao provedor e emissor.
- Frete: opção definida pelo vendedor ou cotação automática.
- Anúncios: CPC, CPM e período fixo; publicação após verificações e pausa em caso de orçamento esgotado ou sinalização.
- Posição patrocinada deve ser rotulada como “Patrocinado”, separada da prioridade orgânica Premium.
- Split automático somente com provedor e contrato que suportem marketplace.

## Limites importantes
Esta entrega continua sendo apenas uma demonstração front-end. Não há backend, banco de dados, contas, autenticação, painel administrativo, cadastro persistente, pedidos reais, cálculo de frete, pagamentos, cobranças, comissões, repasses ou anúncios efetivamente veiculados. Os produtos são exemplos. O formulário não envia nem salva informações. Não inserir dados bancários ou de cartão.

## Próximas etapas técnicas
1. Backend e banco de dados (usuários, lojas, produtos, moderação, pedidos e auditoria).
2. Autenticação e permissões para comprador, vendedor, moderador e administrador.
3. Painel de vendedor, painel administrativo e aprovação de catálogo.
4. Integração de frete, pagamentos, webhooks, reembolsos, comissão e conciliação.
5. Assinaturas Premium e central de anúncios com orçamento, medição e controles.
6. Testes, segurança, privacidade/LGPD e preparação de produção.

Contas de provedores financeiros, contratos, verificações de identidade e autorizações comerciais precisam ser providenciados por um adulto responsável/representante autorizado.

## Publicação
GitHub Pages usa o workflow em `.github/workflows/pages.yml`. Em **Settings → Pages**, a origem deve ser **GitHub Actions**. Endereço esperado:
https://kevin123igcombr-ai.github.io/vitrine/
