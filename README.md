# Vitrine

Marketplace brasileiro em construção, com identidade premium monocromática (preto, branco e cinza).

## Estado atual
O endereço público do GitHub Pages continua sendo uma demonstração front-end. O catálogo, busca, filtros e carrinho funcionam localmente no navegador. O formulário de vendedor e o checkout são prévias; não enviam dados nem realizam operações.

Foi adicionada ao repositório uma primeira base de backend:
- `supabase/migrations/001_initial_schema.sql`: tabelas para perfis, lojas, catálogo, planos, assinaturas, carrinho, pedidos, pagamentos, frete, anúncios, moderação e auditoria; RLS inicial.
- `supabase/migrations/002_server_managed_fields.sql`: proteção de status de loja e criação de lojas pendentes.
- `docs/architecture.md`: arquitetura, regras de negócio, rotas previstas, segurança e etapas de conexão.

**As migrations ainda não foram aplicadas a um projeto Supabase. Não existe banco conectado, API operacional ou processamento financeiro ativo.**

## Regras de produto acordadas
- Mercado brasileiro; experiência web responsiva e PWA planejada.
- Cadastro de vendedores sujeito à análise; produtos aprovados antes de publicação.
- Gratuito: R$ 0/mês, até 10 produtos ativos, loja própria e painel básico.
- Premium: R$ 49,90/mês, produtos ilimitados, relatórios avançados e prioridade orgânica.
- Produtos pendentes não contam no limite. No downgrade, preservar produtos e permitir escolha de até 10 ativos; excedentes pausados.
- Benefícios Premium até o fim do período pago após cancelamento; tolerância para falha de cobrança.
- Comissão configurável pelo administrador, com taxa registrada no item da venda.
- Compradores: Pix e cartão; parcelamento de até 12 vezes sujeito a provedor/emissor.
- Frete definido pelo vendedor ou cotação automática.
- Anúncios CPC, CPM e período fixo; revisão antes de ativar, controle de orçamento e rótulo “Patrocinado”.
- Split apenas se provedor e contrato oferecerem suporte explícito a marketplace.

## Segurança
Nunca colocar chaves privadas ou service_role no navegador/repositório. Não armazenar número completo de cartão ou CVV. Pagamentos só podem ser confirmados por webhook autenticado e idempotente. A habilitação de contas financeiras, contratos, KYC e repasses deve ser feita por adulto responsável/representante autorizado.

## Próximas etapas
1. Criar o projeto Supabase e aplicar migrations em ordem.
2. Implementar funções de servidor e testar RLS.
3. Escolher e contratar provedor de pagamento e frete compatíveis com marketplace.
4. Hospedar o front-end em ambiente com backend/API.
5. Implementar dashboards, moderação, pedidos, assinaturas, anúncios, conciliação e reembolsos.
6. Homologar segurança, LGPD, termos e operação antes do lançamento.

## Publicação da demonstração
GitHub Pages: **Settings → Pages → GitHub Actions**.
https://kevin123igcombr-ai.github.io/vitrine/
