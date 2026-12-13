# Penumbra Cinemas

Plataforma demonstrativa de um cinema premium, com compra de ingressos de ponta a ponta: do catálogo ao ingresso digital com QR Code.

**[Ver a demonstração](https://SEU-USUARIO.github.io/penumbra-cinemas/)**

> Projeto de demonstração. Filmes, cinemas, pessoas, endereços e preços são fictícios. Nenhum pagamento é processado e nenhum dado de cartão é pedido.

## A proposta

A ideia é que comprar um ingresso já faça parte da ida ao cinema. Em vez de um catálogo genérico ou de uma loja virtual comum, o Penumbra foi pensado como uma experiência digital com direção de arte própria, inspirada em salas intimistas: luz âmbar, madeira escura, couro e metal escovado.

O projeto une dois objetivos:

- **Design imersivo**, com composições editoriais, imagens cinematográficas e animações que acompanham a navegação
- **Um sistema que funciona**, em que cada etapa da compra pode ser percorrida, validada e salva, mesmo sem backend

## Funcionalidades

- **Catálogo** com filmes em cartaz e próximas estreias, busca, filtros e ordenação
- **Página do filme** com sinopse, elenco, direção, teaser animado, cinemas e sessões
- **Cinemas** em São Paulo, Rio de Janeiro, Belo Horizonte e Curitiba, com salas, serviços e horários
- **Mapa de assentos** interativo, com poltronas premium, namoradeiras e navegação por teclado
- **Inteira e meia-entrada**, com validação demonstrativa
- **Combos**, cupons, taxas e resumo atualizado a cada escolha
- **Pagamento simulado** por PIX, crédito ou débito, com falha e nova tentativa
- **Meus ingressos** com próximas sessões, histórico, QR Code e cancelamento

## Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| React | interface em componentes |
| TypeScript | tipagem dos dados e das regras |
| Vite | desenvolvimento e build |
| React Router | navegação entre as páginas |
| Framer Motion | transições e animações |
| Zustand | estado da compra, pedidos e perfil |
| CSS | estilos, design tokens e responsividade |
| Lucide React | ícones |
| qrcode.react | QR Code do ingresso |
| LocalStorage | persistência dos pedidos no navegador |
| GitHub Actions e GitHub Pages | publicação do site |

## Identidade visual

- **Cores:** preto profundo `#090909`, carvão `#141312`, madeira `#493020`, âmbar `#C47A36`, dourado `#D2AF75` e branco quente `#F0E8DC`
- **Tipografia:** Cardo nos títulos, DM Sans na interface e Gillius ADF Condensed nas informações compactas
- **Detalhe marcante:** um canhoto de ingresso que se preenche conforme a compra avança

## Experiência

- Layout adaptado para computador, tablet e celular
- Animações reduzidas para quem ativa essa preferência no sistema
- Navegação por teclado, inclusive no mapa de assentos

## Créditos

Os ambientes de cinema são renderizações 3D e os pôsteres são ilustrações, gerados por código para este projeto. As [licenças das fontes](src/assets/fonts/licencas) estão no repositório.
