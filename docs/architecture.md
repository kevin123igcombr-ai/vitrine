# Vitrine — escopo atual

## Decisão de produto
A Vitrine será, nesta etapa, uma **vitrine digital com encaminhamento para contato externo**. Não será um marketplace com checkout interno.

## Fluxo do comprador
1. Acessa o catálogo.
2. Pesquisa e seleciona um produto.
3. Clica em “Comprar pelo contato”.
4. O site abre o link profissional externo configurado.
5. Comprador e vendedor tratam diretamente de disponibilidade, negociação, pagamento e entrega fora da Vitrine.

## Fora do escopo nesta etapa
- Banco de dados conectado.
- Cadastro/autenticação com persistência.
- Carrinho e criação de pedidos reais.
- Checkout, Pix, cartão, parcelamento ou split.
- Cobranças, assinaturas, comissões e repasses pela plataforma.
- Cotação ou contratação de frete dentro do site.

## Configuração do contato
O link profissional será configurado em `CONTACT_URL` no arquivo `index.html` quando o responsável pelo atendimento fornecer o endereço oficial. Para link WhatsApp, o site acrescenta uma mensagem pré-preenchida com o nome do produto. Não inventar ou usar número sem autorização.

## Estado técnico
A publicação atual no GitHub Pages é um front-end estático. Busca e filtros funcionam no navegador e os produtos são dados ilustrativos no próprio arquivo. O formulário de vendedor é demonstrativo e não envia informações. Não há banco de dados nem pagamentos conectados.

## Próximas entregas possíveis
- Ajustar identidade visual e conteúdo do catálogo.
- Criar páginas individuais de produto.
- Preparar painel simples para editar produtos e contato quando houver necessidade de persistência.
- Configurar e testar o link profissional externo quando ele for fornecido.
