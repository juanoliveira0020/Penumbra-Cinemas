import type { Concession } from '../types';

export const concessions: Concession[] = [
  { id: 'combo-sessao', name: 'Combo Sessão', description: 'Pipoca média e refrigerante 500 ml.', category: 'Combos', price: 34 },
  { id: 'combo-dois', name: 'Combo para Dois', description: 'Pipoca grande, dois refrigerantes e um chocolate.', category: 'Combos', price: 58 },
  { id: 'combo-penumbra', name: 'Combo Penumbra', description: 'Pipoca trufada, duas taças de espumante sem álcool e bombons.', category: 'Combos', price: 92 },
  { id: 'pipoca-p', name: 'Pipoca salgada pequena', description: 'Estourada na hora, com manteiga de verdade.', category: 'Pipoca', price: 18 },
  { id: 'pipoca-g', name: 'Pipoca salgada grande', description: 'Para dividir, ou não.', category: 'Pipoca', price: 28 },
  { id: 'pipoca-caramelo', name: 'Pipoca de caramelo e flor de sal', description: 'Porção média.', category: 'Pipoca', price: 30 },
  { id: 'refri', name: 'Refrigerante 500 ml', description: 'Cola, guaraná ou limão.', category: 'Bebidas', price: 12 },
  { id: 'agua', name: 'Água mineral', description: 'Com ou sem gás, 350 ml.', category: 'Bebidas', price: 8 },
  { id: 'cha', name: 'Chá gelado da casa', description: 'Hibisco com laranja.', category: 'Bebidas', price: 15 },
  { id: 'chocolate', name: 'Barra de chocolate 70%', description: '80 g, produção artesanal.', category: 'Extras', price: 16 },
  { id: 'nachos', name: 'Nachos com queijo', description: 'Servidos quentes.', category: 'Extras', price: 26 },
  { id: 'manta', name: 'Manta para a sessão', description: 'Empréstimo durante o filme.', category: 'Extras', price: 10 },
];
