# Penumbra Cinemas

Plataforma demonstrativa de cinema com compra de ingressos de ponta a ponta: catálogo, escolha de cinema e sessão, mapa de assentos, inteira e meia, combos, dados do comprador, revisão, pagamento simulado, ingresso digital com QR e histórico.

Filmes, cinemas, pessoas, endereços e preços são fictícios. **Nenhum pagamento é processado e nenhum dado de cartão é pedido.**

## Como rodar

Requer Node.js 20.19 ou mais novo.

```bash
npm install
npm run dev
```

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm run build` | checa os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | serve a pasta `dist/` |
| `npm run typecheck` | só a checagem de tipos |

As rotas usam `HashRouter`, então o `dist/` funciona em qualquer hospedagem estática, sem regra de redirecionamento.

> **Estado da verificação.** O ambiente onde o projeto foi escrito não tinha acesso ao registro npm. Vite, React Router, Framer Motion, Zustand, Lucide e a biblioteca de QR **não foram instalados**: os testes de navegador rodaram com substitutos locais dessas bibliotecas, e a checagem de tipos usou declarações provisórias. Rode `npm install && npm run build` e percorra uma compra antes de considerar a base validada com as versões reais.

## Para testar o fluxo

| Item | Valor |
| --- | --- |
| Dados do comprador | botão “Preencher com dados de exemplo” |
| Meia-entrada | qualquer categoria e um comprovante inventado com 4 ou mais caracteres |
| Cupom `PRIMEIRASESSAO` | 15% sobre os ingressos |
| Cupom `PIPOCA10` | R$ 10 com pelo menos R$ 40 em combos e produtos |
| Cartão de teste final `0000` | pagamento aprovado |
| Cartão de teste final `0002` | pagamento recusado, com opção de tentar de novo |
| PIX | botões para simular aprovação ou falha |

Regras de preço (em `src/utils/pricing.ts`): desconto antes das 17h, acréscimo no fim de semana, 30% a menos às quartas, meia por 50%, acréscimo em poltrona premium e namoradeira, taxa de R$ 3,50 por ingresso, no máximo 8 assentos por pedido e reserva de 10 minutos.

## Organização

```
src/
├── app/          aplicação, rotas com carregamento sob demanda, tratamento de erros
├── components/   layout, navegação, animação, filmes, cinema, sessões, assentos, ingressos, checkout, ui
├── pages/        uma por rota
├── store/        estado (Zustand) e persistência
├── hooks/        carregamento, guarda das etapas da compra, totais
├── services/     catálogo, sessões, assentos, pedidos, pagamento, armazenamento
├── data/         dados de demonstração
├── types/        modelos
├── utils/        datas, preços, validações
├── assets/       imagens, pôsteres e fontes
└── styles/       tokens e CSS por área
```

O que fica salvo no navegador: reserva em andamento, pedidos (com CPF mascarado) e perfil no `localStorage`; dados do comprador no `sessionStorage`. O número do comprovante de meia não é gravado.

## Caminho para um backend real

As telas falam com `services/` e `store/`; é ali que as integrações entram.

| Necessidade | Onde trocar |
| --- | --- |
| API REST de catálogo | `services/catalogService.ts` (já assíncrono) |
| Grade de sessões | `services/sessionService.ts` |
| Disponibilidade e reserva de assentos | `services/seatService.ts` e `holdExpiresAt` em `store/bookingStore.ts`; o bloqueio precisa ser feito no servidor |
| Banco de dados de pedidos | `services/orderService.ts` e `store/orderStore.ts` |
| Gateway de pagamento | `charge` em `services/paymentService.ts`, com os dados de cartão sempre no componente do próprio provedor |
| Autenticação | `store/profileStore.ts` e a página de Perfil |

Preços, cupons, limite de assentos e meia-entrada hoje são calculados no cliente. Em produção, o servidor precisa recalcular e validar tudo.

## Imagens e fontes

- Os cenários em `src/assets/img` são renderizações 3D e os pôsteres em `src/assets/posters` são ilustrações, ambos gerados por código para este projeto. Não são fotografias de cinemas existentes.
- O “teaser” de cada filme é uma sequência animada de demonstração, não um vídeo.
- Fontes: Cardo e DM Sans (SIL Open Font License) e Gillius ADF Condensed, da Arkandis Digital Foundry (GPL 2+ com exceção para fontes). Os textos das licenças estão em `src/assets/fonts/licencas`.
