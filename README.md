# Vitrine — site e operação de tráfego pago

A Vitrine está sendo estruturada como uma plataforma de planejamento, análise e gestão de tráfego pago para empresas de diferentes portes.

## Endereços
- Site institucional: https://kevin123igcombr-ai.github.io/vitrine/
- Painel administrativo demonstrativo: https://kevin123igcombr-ai.github.io/vitrine/admin.html
- Central de gestão de projetos: https://kevin123igcombr-ai.github.io/vitrine/projects.html
- Área do cliente: https://kevin123igcombr-ai.github.io/vitrine/client.html
- Repositório: https://github.com/kevin123igcombr-ai/vitrine

## Estado verificado do projeto
- O site institucional, o painel administrativo e a área do cliente são páginas estáticas publicadas no GitHub Pages.
- O painel administrativo ainda mantém empresas, campanhas, tarefas e automações demonstrativas no armazenamento local do navegador. Esses dados não são compartilhados entre dispositivos ou usuários.
- O formulário público é demonstrativo: valida os campos, mas não envia nem armazena os dados digitados.
- A área do cliente possui estrutura de autenticação Supabase e verificações para evitar renderizações concorrentes, mas não deve ser considerada pronta para clientes reais até concluir os testes de autenticação, associação de membros e políticas de acesso.
- As páginas `privacy.html` e `terms.html` explicam os limites atuais da demonstração; não substituem revisão jurídica ou documentos definitivos.
- A página `404.html`, `robots.txt` e `sitemap.xml` foram adicionados para melhorar navegação e descoberta do site.
- As páginas de administração, portal e inteligência usam `noindex,nofollow`; isso reduz indexação por buscadores, mas não é controle de acesso.
- O projeto Supabase `vitrine` está ativo na região `us-east-1`.
- Foram verificadas sete tabelas públicas: `organizations`, `organization_members`, `clients`, `campaign_proposals`, `approval_events`, `audit_events` e `client_portal_memberships`. Todas estão com RLS habilitado.
- A última consulta encontrou uma organização e um vínculo de equipe; clientes, propostas, eventos e vínculos do portal estavam vazios. Não foi confirmada uma conta de cliente final.
- A verificação atual do Supabase retornou um aviso de segurança relacionado à proteção contra senhas comprometidas desativada. A auditoria adicional de privilégios também identificou permissões que exigem revisão do responsável pelo projeto. O banco não deve ser considerado pronto para dados reais até essa revisão.
- Não há métricas reais de campanhas exibidas nos painéis. As integrações de leitura de Meta Ads, Google Ads e GA4 ainda precisam ser validadas de ponta a ponta com fontes e permissões apropriadas.

## Arquitetura
1. **Frontend:** site institucional, painel administrativo e área do cliente.
2. **Autenticação:** Supabase Auth, com contas individuais e sem cadastro público aberto.
3. **Banco:** PostgreSQL/Supabase com isolamento por organização e políticas RLS.
4. **API segura:** funções de servidor para validar permissões e integrar plataformas; não colocar segredos no frontend.
5. **Plataformas de mídia:** começar com leitura de dados autorizada de Meta Ads, Google Ads e Analytics.
6. **Aprovação:** cada ação com impacto financeiro precisa de autorização explícita e registro.
7. **Auditoria:** histórico de decisões e alterações relevantes.

## Regras de operação
- A automação pode organizar informações, analisar dados disponíveis e preparar recomendações.
- Nenhuma campanha pode ser publicada, pausada ou alterada sem aprovação prévia explícita do responsável pela conta.
- Nenhum orçamento pode ser aumentado automaticamente.
- Aprovar uma proposta no painel demonstrativo altera apenas o status visual; não executa campanhas.
- Limites por cliente e período devem ser definidos antes de qualquer futura execução.
- Se os dados forem insuficientes, o sistema deve indicar a ausência de dados em vez de inventar resultados.

## Segurança e privacidade
- Nunca adicionar senhas, tokens OAuth, chaves privadas ou chaves service-role ao HTML, JavaScript público, repositório ou navegador.
- Segredos ficam somente em ambiente de servidor protegido.
- A service-role key ignora RLS e nunca deve ser usada no frontend.
- Aplicar o princípio do menor privilégio e testar o isolamento entre organizações e entre clientes do portal.
- Coletar somente os dados necessários e obter as autorizações apropriadas.
- Não usar o painel demonstrativo para armazenar dados reais ou sensíveis de clientes.
- Backups locais são arquivos JSON; devem ser guardados em local privado e não substituem backups gerenciados do banco.

## Próximas etapas antes de produção
1. Testar as políticas RLS com contas de owner, manager, analyst, viewer e cliente do portal.
2. Revisar os índices ausentes e as políticas permissivas de leitura apontadas pelo advisor de desempenho.
3. Criar e testar usuários autorizados, sem habilitar cadastro público irrestrito.
4. Concluir a associação de usuários do portal aos registros de clientes.
5. Implementar API/Edge Functions para operações que exigem segredos.
6. Conectar fontes de anúncios com permissões mínimas, começando por leitura.
7. Testar backups, restauração e recuperação de falhas.
8. Fazer testes de ponta a ponta em ambiente de staging antes de inserir dados reais.

## Estado atual do backend e da IA
- O site público continua no GitHub Pages. O projeto Vercel está configurado para previews, mas não está marcado como produção ativa; os previews exigem proteção SSO.
- A API `/api/assistant` está preparada no Vercel, mas `VITRINE_AI_ENABLED=false` permanece em todos os ambientes. Não há chave de IA criada nem chamada de modelo validada; portanto, a IA generativa não está ativa e não há consumo de modelo.
- O chat demonstrativo pode transmitir a mensagem atual, parte do histórico recente e preferências ao endpoint técnico. O endpoint informa a indisponibilidade antes de chamar qualquer provedor de IA; o aplicativo não grava o histórico em banco.
- O workflow `Vitrine quality checks` valida HTML, scripts inline, links locais, sintaxe JavaScript e testes da API com chamadas externas bloqueadas.

## Limites desta entrega
As melhorias no painel demonstrativo não transformam automaticamente a aplicação estática em um sistema multiusuário. A publicação de páginas no GitHub Pages não implanta uma API de servidor, não conecta contas de anúncios e não autoriza movimentações financeiras.


## Melhorias recentes de qualidade
- O formulário público deixou de persistir dados pessoais no `localStorage`: ele apenas simula o envio e informa que nenhum dado foi transmitido.
- O portal do cliente ignora respostas assíncronas antigas quando a sessão muda, anuncia mensagens de estado com `aria-live` e trata campos ausentes de propostas sem quebrar a renderização.
- A validação contínua verifica estrutura básica, scripts inline, IDs duplicados, links e âncoras locais, links `target=_blank` e sinais comuns de segredos no frontend.
- As páginas estáticas institucionais, legais e de erro entram na validação automática.

## Limites que continuam pendentes
- As páginas administrativas e de projetos agora exigem sessão Supabase e vínculo de equipe com papel `owner`, `manager` ou `analyst`. A autorização dos registros no banco continua sendo feita por RLS; a camada visual do GitHub Pages não é, isoladamente, uma barreira de servidor.
- Não há contas de autenticação, empresas, clientes, propostas, associações do portal ou buckets de armazenamento no Supabase na última consulta.
- Não há conexão autenticada com Meta Ads, Google Ads ou GA4.
- A execução de campanhas, alterações de orçamento e outras ações financeiras continuam fora do escopo do ambiente demonstrativo.


## Central de gestão de projetos
A página `projects.html` exige sessão e vínculo de equipe autorizado antes de exibir o workspace demonstrativo com portfólio de projetos, cadastro e edição de escopo, cliente, categoria, responsável, datas e status; tarefas vinculadas, prioridades, observações, quadro Kanban, calendário de entregas, registro de decisões, indicadores operacionais, exportação CSV e backup/restauração JSON. Os registros usam chaves próprias no `localStorage` do navegador e não são sincronizados com o painel de tarefas antigo, outros dispositivos ou membros da equipe. A central não possui autenticação própria e não deve receber dados reais, pessoais, financeiros ou confidenciais. O progresso é calculado pelas tarefas vinculadas; não é uma previsão de prazo ou resultado.


## Controle de acesso da equipe (implementação inicial)
O arquivo `access-guard.js` valida a sessão com `auth.getUser()` e consulta `organization_members` para liberar somente papéis internos `owner`, `manager` e `analyst`. Usuários vinculados apenas ao portal do cliente não recebem acesso à interface administrativa. O login não oferece cadastro público. O Portal do Cliente mantém seu fluxo separado e confirma a identidade da sessão antes de consultar vínculos.

**Limite importante:** GitHub Pages publica HTML/JavaScript estático; o bloqueio visual pode ser contornado por alguém com conhecimento técnico e não protege código ou dados armazenados no navegador. Não inserir dados reais no painel local. Os dados persistentes de backend devem permanecer exclusivamente em tabelas protegidas por RLS, e operações privilegiadas exigem servidor/Edge Functions. A proteção do banco não equivale à autenticação integral do site administrativo.


## Preparação para hospedagem Netlify
- A configuração de publicação está em `netlify.toml`.
- A função de servidor adaptadora está em `netlify/functions/assistant.js`; a IA permanece desativada por padrão.
- O procedimento para o responsável conectar a conta e validar um deploy de teste está em `docs/netlify-setup.md`.
- Esta preparação não significa que o site já foi publicado na Netlify ou que está pronto para dados reais.
