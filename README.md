# Vitrine

Vitrine é uma vitrine digital brasileira, com identidade premium monocromática (preto, branco e cinza).

## Modelo de funcionamento definido
- O site apresenta produtos, categorias e lojas.
- O cliente pesquisa e escolhe um produto.
- Ao clicar em **Comprar pelo contato**, será encaminhado para um link profissional externo.
- A negociação, confirmação de disponibilidade, pagamento e entrega acontecem diretamente entre comprador e vendedor, fora da Vitrine.
- A Vitrine não terá checkout, processamento de pagamento ou cobrança interna nesta etapa.
- Não conectar banco de dados nesta etapa. O catálogo atual é demonstrativo e fica definido no próprio front-end.

## Configurar o link profissional
No arquivo `index.html`, localize a constante `CONTACT_URL` e insira o link profissional oficial quando ele estiver disponível. Para WhatsApp, use o formato `https://wa.me/55DDDNUMERO` com número profissional completo, incluindo código do país e DDD. Não use número sem autorização.

Enquanto o link não for configurado, o botão informa que o contato ainda será habilitado.

## Estado atual
O site publicado no GitHub Pages é uma demonstração front-end. Busca e filtros funcionam no navegador. Os produtos são exemplos ilustrativos; o formulário de interesse de vendedores é apenas uma prévia e não envia nem salva dados.

## Recursos planejados
- Catálogo com busca e filtros.
- Páginas de produtos e lojas.
- Encaminhamento para contato profissional externo.
- Área administrativa para atualizar produtos e links, em uma etapa futura.

## Publicação
https://kevin123igcombr-ai.github.io/vitrine/
