# Vitrine — site e operação de tráfego pago

A Vitrine está sendo estruturada como uma agência/plataforma de planejamento, análise e gestão de tráfego pago para empresas de diferentes portes.

## Endereços
- Site institucional: https://kevin123igcombr-ai.github.io/vitrine/
- Painel demonstrativo: https://kevin123igcombr-ai.github.io/vitrine/admin.html

## Estado real do projeto
- O site institucional é uma página estática publicada no GitHub Pages.
- `admin.html` é um protótipo visual. Os cadastros ficam apenas no armazenamento local do navegador e são dados de demonstração.
- O banco de dados Supabase ainda não foi provisionado nem conectado.
- A migração inicial de banco e as instruções de arquitetura estão em `supabase/migrations/`.
- Meta Ads, Google Ads e Google Analytics ainda não estão conectados.
- Não há campanhas reais, dados de desempenho reais ou execução de anúncios pelo painel.

## Arquitetura prevista
1. **Frontend:** site institucional e painel.
2. **Autenticação:** Supabase Auth, com usuários individuais.
3. **Banco:** PostgreSQL/Supabase com isolamento por organização e políticas RLS.
4. **API segura:** Supabase Edge Functions para validação de permissões e integrações no servidor.
5. **Plataformas de mídia:** Meta Ads e Google Ads, começando por leitura de dados com permissões mínimas.
6. **Aprovação:** cada ação de impacto financeiro precisa de autorização explícita e registro.
7. **Auditoria:** histórico de decisões e alterações.

## Regras de operação
- A automação limitada pode analisar dados e preparar recomendações.
- Nenhuma campanha pode ser publicada, pausada ou alterada sem aprovação prévia explícita.
- Nenhum orçamento pode ser aumentado automaticamente.
- A aprovação interna de uma proposta não executa a campanha.
- Limites por cliente e período devem ser configurados antes de qualquer futura execução.
- Se os dados forem insuficientes, o sistema deve sinalizar isso em vez de inventar resultados.

## Segurança e privacidade
- Nunca adicionar senhas, tokens OAuth, chaves privadas ou chaves service-role ao HTML, JavaScript público, repositório ou navegador.
- Segredos ficam apenas em ambiente de servidor protegido.
- A service-role key ignora RLS e nunca deve ser usada no frontend.
- Aplicar o princípio do menor privilégio e testar o isolamento entre organizações.
- Coletar somente dados necessários e obter as autorizações apropriadas.
- Dados reais de clientes só devem ser cadastrados depois de autenticação, RLS, backups e controles de acesso serem testados.

## Preparação do backend
A configuração de infraestrutura precisa ser feita em uma conta Supabase administrada pelo responsável autorizado pela operação:
1. Criar um projeto de teste no Supabase.
2. Aplicar `supabase/migrations/0001_vitrine_ads_core.sql`.
3. Configurar autenticação, URLs permitidas e usuários.
4. Validar o acesso de owner, manager, analyst e viewer.
5. Configurar secrets exclusivamente no ambiente de servidor.
6. Só então iniciar a conexão do painel com a API.

O arquivo `.env.example` contém apenas nomes de variáveis; não coloque valores reais nele.

## Limites desta entrega
Esta alteração prepara o modelo de dados e a documentação, mas não cria uma conta Supabase, não implanta um backend, não configura OAuth e não conecta contas de anúncios. Essas etapas exigem acesso autorizado às contas externas e validação por um adulto responsável pela operação.
