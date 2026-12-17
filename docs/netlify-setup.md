# Publicação da Vitrine na Netlify

Este guia prepara a publicação sem ativar cobranças, IA paga ou integrações de anúncios.

## Situação atual

- Configuração Netlify adicionada em `netlify.toml`.
- Função `/api/assistant` adaptada para Netlify em `netlify/functions/assistant.js`.
- A função de IA continua desativada por padrão. Não configure chaves de IA nem altere `VITRINE_AI_ENABLED`.
- Nenhum deploy foi realizado por este commit.

## Conexão da conta

A conta de hospedagem e a aceitação dos termos devem ficar sob responsabilidade de um adulto responsável.

1. O responsável cria/acessa uma conta Netlify e conecta sua conta GitHub.
2. Escolhe **Add new project** / **Import an existing project**.
3. Seleciona o repositório `kevin123igcombr-ai/vitrine`.
4. Para a primeira validação, seleciona a branch `feat/ai-assistant-backend`, não a branch principal.
5. Confere as configurações:
   - Build command: vazio (não há etapa de build).
   - Publish directory: `.`
   - Functions directory: `netlify/functions` (já definida no `netlify.toml`).
   - Node: versão 22 (já definida no `netlify.toml`).
6. Mantém variáveis de IA ausentes ou desativadas. Não adicione tokens, chaves privadas ou credenciais no GitHub.
7. Faz o primeiro deploy de teste e valida as páginas e a função antes de considerar qualquer publicação oficial.

## Testes obrigatórios antes de uso real

- Abrir a página inicial, navegação, páginas de projetos, login e portal.
- Confirmar que `/api/assistant` responde com JSON e permanece desativada (503) enquanto não houver autorização e credenciais aprovadas.
- Confirmar que formulários e painéis não sejam tratados como armazenamento multiusuário se ainda estiverem em modo demonstrativo.
- Revisar autenticação, políticas RLS e alertas de segurança do Supabase antes de inserir dados reais.
- Não inserir dados pessoais, financeiros ou confidenciais de clientes durante a validação.

## Limites importantes

A hospedagem das páginas não conclui a autenticação do painel, a integração com plataformas de anúncios nem a prontidão do banco para produção. Não publicar campanhas, alterar orçamentos ou habilitar chamadas pagas de IA durante esta etapa.
