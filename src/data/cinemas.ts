import type { Cinema, Room } from '../types';
import { photos } from './assets';

const grande: Room = { id: 's1', name: 'Sala 1 · Panorama', kind: 'grande', formats: ['Tela Grande', '3D'], features: ['Tela de 18 m', 'Som envolvente', 'Projeção a laser'] };
const s2: Room = { id: 's2', name: 'Sala 2 · Nogueira', kind: 'padrao', formats: ['2D'], features: ['Revestimento em madeira', 'Poltronas de couro'] };
const s3: Room = { id: 's3', name: 'Sala 3 · Bronze', kind: 'padrao', formats: ['2D', '3D'], features: ['Projeção 3D', 'Poltronas de couro'] };
const vip: Room = { id: 'vip', name: 'Sala VIP · Âmbar', kind: 'vip', formats: ['VIP'], features: ['Poltronas reclináveis', 'Atendimento no lugar', 'Mesa lateral individual'] };

const bar = { key: 'bar', label: 'Bar e bombonière' } as const;
const access = { key: 'access', label: 'Acessibilidade em todas as salas' } as const;
const parking = { key: 'parking', label: 'Estacionamento com manobrista' } as const;
const lounge = { key: 'lounge', label: 'Lounge de espera' } as const;
const recliner = { key: 'recliner', label: 'Poltronas reclináveis' } as const;
const sound = { key: 'sound', label: 'Som envolvente' } as const;

/** Unidades fictícias. Endereços e telefones não existem. */
export const cinemas: Cinema[] = [
  {
    id: 'jardins', name: 'Penumbra Jardins', city: 'São Paulo', neighborhood: 'Jardins',
    address: 'Alameda das Lanternas, 240', phone: '(11) 0000-2400', opening: 'Todos os dias, das 13h à 0h30',
    description: 'A primeira casa. Quatro salas em torno de um bar de nogueira, com um corredor de arcos que já avisa: aqui se fala baixo.',
    cover: photos.lounge,
    photos: [{ src: photos.lounge, caption: 'Bar dos arcos' }, { src: photos.hero, caption: 'Sala 2, Nogueira' }, { src: photos.poltronas, caption: 'Sala VIP' }],
    services: [bar, recliner, lounge, parking, access, sound],
    experiences: ['Sala VIP', 'Cineclube às terças', 'Sessão Azul', 'Maratonas'],
    rooms: [grande, s2, s3, vip],
  },
  {
    id: 'pinheiros', name: 'Penumbra Pinheiros', city: 'São Paulo', neighborhood: 'Pinheiros',
    address: 'Rua do Projecionista, 87', phone: '(11) 0000-0870', opening: 'Todos os dias, das 13h à 0h',
    description: 'Um galpão reformado com três salas e um foyer estreito de ripas e luz baixa. É a casa dos cineclubes e das pré-estreias.',
    cover: photos.corredor,
    photos: [{ src: photos.corredor, caption: 'Corredor das salas' }, { src: photos.sala, caption: 'Sala 1, Panorama' }, { src: photos.bar, caption: 'Balcão' }],
    services: [bar, lounge, access, sound],
    experiences: ['Cineclube às terças', 'Pré-estreias', 'Sessão Azul'],
    rooms: [grande, s2, s3],
  },
  {
    id: 'gavea', name: 'Penumbra Gávea', city: 'Rio de Janeiro', neighborhood: 'Gávea',
    address: 'Travessa da Maré Alta, 15', phone: '(21) 0000-0150', opening: 'Todos os dias, das 13h à 0h30',
    description: 'Duas salas VIP de fato silenciosas, um lounge voltado para o jardim e a maior tela da rede no Rio.',
    cover: photos.poltronas,
    photos: [{ src: photos.poltronas, caption: 'Poltronas da Sala Âmbar' }, { src: photos.tela, caption: 'Sala Panorama' }, { src: photos.detalhe, caption: 'Mesa lateral' }],
    services: [bar, recliner, lounge, parking, access],
    experiences: ['Sala VIP', 'Jantar e sessão', 'Sessões especiais'],
    rooms: [grande, s2, vip],
  },
  {
    id: 'savassi', name: 'Penumbra Savassi', city: 'Belo Horizonte', neighborhood: 'Savassi',
    address: 'Rua dos Carretéis, 512', phone: '(31) 0000-5120', opening: 'Todos os dias, das 14h à 0h',
    description: 'Três salas compactas, pensadas para que nenhuma poltrona fique longe demais da tela.',
    cover: photos.sala,
    photos: [{ src: photos.sala, caption: 'Sala 3, Bronze' }, { src: photos.corredor, caption: 'Acesso às salas' }, { src: photos.lounge, caption: 'Bar' }],
    services: [bar, access, sound],
    experiences: ['Cineclube às terças', 'Sessão Mães e Bebês'],
    rooms: [grande, s2, s3],
  },
  {
    id: 'batel', name: 'Penumbra Batel', city: 'Curitiba', neighborhood: 'Batel',
    address: 'Alameda do Feixe de Luz, 33', phone: '(41) 0000-0330', opening: 'Todos os dias, das 14h à 0h',
    description: 'Lareira no lounge, couro escuro nas salas e café passado na hora. Feita para as noites frias.',
    cover: photos.bar,
    photos: [{ src: photos.bar, caption: 'Café e bar' }, { src: photos.hero, caption: 'Sala Nogueira' }, { src: photos.detalhe, caption: 'Sala VIP' }],
    services: [bar, recliner, lounge, parking, access],
    experiences: ['Sala VIP', 'Sessões especiais', 'Maratonas'],
    rooms: [s2, s3, vip],
  },
];

export const cities = [...new Set(cinemas.map((c) => c.city))];
