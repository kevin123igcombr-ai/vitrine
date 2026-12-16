# Vitrine 1.0 — auditoria de prontidão

Data da auditoria: 2026-12-15  
Branch: `feat/ai-assistant-backend`

Este documento registra bloqueios observados na revisão técnica. Não representa aprovação para produção.

## Estado confirmado

- O site institucional e as páginas de demonstração existem.
- O painel administrativo tem uma área conectada ao Supabase para clientes, propostas e vínculos de portal.
- O portal do cliente usa Supabase Auth e consulta vínculos e propostas aprovadas.
- O endpoint `/api/assistant` existe, mas `VITRINE_AI_ENABLED` permanece desligado. Nenhuma chamada de modelo deve ser feita enquanto não houver política de custos aprovada.
- O site público está no GitHub Pages; o endpoint de API está preparado no Vercel. A publicação atual não forma uma implantação pública integrada.
- A autenticação visual do painel não substitui as políticas de autorização do banco.

## Bloqueios críticos — revisão do responsável pela conta

1. **Privilégios de banco:** a auditoria encontrou privilégios `TRUNCATE` para `anon` e `authenticated` em tabelas do schema `public`. RLS não protege contra `TRUNCATE`. O responsável técnico deve revisar privilégios efetivos, revogar permissões excessivas e verificar o resultado antes de qualquer uso com dados reais.
2. **Função de decisão de propostas:** `public.decide_campaign_proposal` chama `public.has_org_role`, mas a função identificada na inspeção está em `private.has_org_role`. Corrigir a referência e testar a função em ambiente controlado antes de liberar decisões.
3. **Proteção de senhas:** o Security Advisor informa que a proteção contra senhas vazadas está desativada. O responsável pela conta deve avaliar e habilitar essa proteção.
4. **Políticas e funções privilegiadas:** revisar todas as políticas RLS, privilégios de execução e funções `SECURITY DEFINER`; não ampliar permissões apenas para eliminar erros de interface.

Nenhuma dessas configurações foi alterada nesta etapa.

## Bloqueios funcionais

- Testar criação e associação de organização, cliente, usuário do portal e proposta com contas de teste distintas.
- Confirmar isolamento entre organizações e entre clientes; um usuário do portal só pode ver os próprios registros aprovados.
- Corrigir e validar o fluxo de aprovação/rejeição com trilha de auditoria.
- Validar recuperação de senha, confirmação de e-mail, logout, expiração e renovação de sessão.
- Integrar os formulários públicos a um backend real com proteção contra spam, validação, consentimento e política de retenção. Até lá, mantê-los claramente como demonstração.
- Integrar métricas de campanhas apenas após autorização explícita do titular das contas de anúncios e testes de leitura. Não prometer relatórios reais sem dados de origem.
- O atendimento administrativo ainda contém respostas demonstrativas. A interface não deve afirmar que usa IA generativa enquanto o endpoint não estiver conectado e validado.
- O portal de demonstração não deve receber dados pessoais, credenciais ou informações comerciais reais.

## Publicação e custos

- Manter chamadas de modelo desligadas e não criar chaves pagas ou contratar serviços.
- Não mudar planos, limites de gastos, domínios, proteção de implantação ou ambiente de produção sem aprovação explícita do responsável adulto pela conta.
- Antes de oferecer serviço comercial, escolher hospedagem adequada ao uso comercial e validar que o plano e os termos permitem esse uso.
- Implantar primeiro em ambiente de teste protegido, com dados fictícios; só depois considerar produção.

## Critério de liberação

A Vitrine só deve ser considerada pronta para clientes reais quando os bloqueios críticos forem resolvidos, os fluxos de autenticação e autorização passarem por testes com usuários separados, os formulários tiverem destino e política de dados definidos, os relatórios exibirem dados de origem verificável e a implantação pública estiver integrada e revisada.
