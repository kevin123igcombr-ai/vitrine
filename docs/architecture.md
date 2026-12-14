# Vitrine — arquitetura de implementação

## Estado honesto do produto
A publicação atual em GitHub Pages é o front-end demonstrativo. As migrations em `supabase/migrations` são a base de dados planejada para PostgreSQL/Supabase; elas ainda não foram aplicadas a um projeto Supabase e, portanto, não existe banco conectado neste momento.

## Módulos
- Identidade e acesso: Supabase Auth; perfis com papéis buyer, seller, moderator e admin.
- Lojas: solicitação de abertura, análise e ativação por moderação.
- Catálogo: produtos em rascunho/pendentes; somente aprovados em lojas ativas aparecem publicamente.
- Planos: Gratuito (R$ 0; 10 produtos ativos) e Premium (R$ 49,90/mês; produtos ilimitados, relatórios e prioridade orgânica).
- Pedidos: carrinho, snapshots de preço/endereço, itens agrupados por loja e estados de pedido.
- Pagamentos: camada adaptadora para Pix e cartão. Não armazenar PAN/CVV; usar checkout/tokenização do provedor.
- Financeiro: comissão versionada em pontos-base e congelada nos itens no momento do pedido; ledger e conciliação são etapas obrigatórias antes de liberar repasses.
- Frete: modo definido pelo vendedor ou cotação via integração.
- Publicidade: CPC, CPM e período fixo; revisão antes de ativar, orçamento limitado e rótulo Patrocinado.
- Administração: moderação, regras de comissão, auditoria, suporte e relatórios.

## Regras de negócio confirmadas
- Produtos pendentes não contam no limite de 10 do plano gratuito.
- Ao fazer downgrade, preservar todos os produtos e permitir que o vendedor escolha até 10 ativos; excedentes ficam pausados.
- Cancelamento Premium mantém benefícios até o fim do período pago; falha de cobrança deve ter período de tolerância.
- Prioridade orgânica Premium não se confunde com anúncio patrocinado.
- Comissão configurável pelo administrador e calculada conforme regra vigente na criação/fechamento da venda, com a taxa registrada no item.
- Parcelamento em até 12 vezes é apenas limite de produto; disponibilidade, juros, taxas e aprovação dependem do adquirente/emissor.
- Split só poderá ser ativado se o provedor e o contrato de marketplace oferecerem suporte explícito.

## Segurança e integridade
- RLS habilitado nas tabelas de negócio.
- Clientes não podem criar pagamentos, confirmar webhooks, aprovar produtos, mudar status de lojas, emitir reembolsos, criar lançamentos financeiros ou alterar assinaturas diretamente.
- A confirmação de pagamento depende de webhook autenticado e idempotente do provedor, nunca do retorno do navegador.
- Valores monetários em centavos; chaves de idempotência e eventos externos únicos.
- Credenciais privilegiadas ficam apenas no servidor/secret manager. Nunca publicar service_role, tokens privados ou segredos no repositório.
- Não armazenar dados completos de cartão ou CVV.
- Antes de produção: testes de RLS, revisão de permissões, LGPD, termos, política de privacidade, política de devolução, backups, monitoramento e plano de resposta a incidentes.

## Rotas de servidor previstas
- `POST /api/stores`: solicitar loja.
- `POST /api/products`: criar produto como pending/draft.
- `POST /api/products/:id/submit`: enviar para moderação.
- `POST /api/admin/products/:id/review`: aprovar/rejeitar (moderador/admin).
- `POST /api/cart/items`: atualizar carrinho validando estoque e preço no servidor.
- `POST /api/checkout/quote`: recalcular subtotal, frete, comissão e total no servidor.
- `POST /api/checkout/session`: criar sessão no provedor e pedido pendente com idempotência.
- `POST /api/webhooks/:provider`: validar assinatura, deduplicar evento e atualizar pagamento/pedido.
- `POST /api/subscriptions`: iniciar/alterar plano no provedor.
- `POST /api/ads`: criar campanha em rascunho.
- `POST /api/admin/commission-rules`: versionar comissão.
- `POST /api/refunds`: solicitar reembolso pelo fluxo autorizado.

## O que falta para conectar e operar
1. Criar projeto Supabase e aplicar migrations na ordem.
2. Configurar autenticação, domínio autorizado, buckets privados e políticas de armazenamento.
3. Implementar e testar funções server-side para checkout, webhooks, moderação, assinatura, anúncios, frete, comissão e reembolso.
4. Escolher provedor de pagamento e frete que atendam marketplace no Brasil; validar split, taxas, parcelamento e responsabilidades em contrato.
5. Criar hospedagem com runtime de servidor (GitHub Pages não executa API/Edge Functions).
6. Executar testes automatizados, testes de segurança e homologação ponta a ponta antes de produção.

## Acesso e responsabilidade
A criação de contas de provedor, contratos, validação de identidade, dados bancários e habilitação de repasses exige o titular/representante legal autorizado. Para este projeto, um adulto responsável deve conduzir essas etapas. Não envie senhas, tokens, chaves privadas ou dados de cartão pelo chat.
