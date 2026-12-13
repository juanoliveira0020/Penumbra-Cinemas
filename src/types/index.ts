export type Format = '2D' | '3D' | 'Tela Grande' | 'VIP';
export type Language = 'Dublado' | 'Legendado' | 'Nacional';
export type Rating = 'L' | '10' | '12' | '14' | '16' | '18';

export interface Movie {
  id: string;
  title: string;
  tagline: string;
  synopsis: string;
  genres: string[];
  duration: number;
  rating: Rating;
  director: string;
  cast: { name: string; role: string }[];
  country: string;
  year: number;
  formats: Format[];
  languages: Language[];
  status: 'now' | 'soon';
  /** Dias até a estreia, contados a partir de hoje (apenas status "soon"). */
  premiereInDays?: number;
  popularity: number;
  poster: string;
  backdrop: string;
}

export type RoomKind = 'padrao' | 'grande' | 'vip';

export interface Room {
  id: string;
  name: string;
  kind: RoomKind;
  formats: Format[];
  features: string[];
}

export type ServiceKey = 'bar' | 'parking' | 'access' | 'lounge' | 'recliner' | 'sound';

export interface Cinema {
  id: string;
  name: string;
  city: string;
  neighborhood: string;
  address: string;
  phone: string;
  opening: string;
  description: string;
  cover: string;
  photos: { src: string; caption: string }[];
  services: { key: ServiceKey; label: string }[];
  experiences: string[];
  rooms: Room[];
}

export interface Session {
  id: string;
  movieId: string;
  cinemaId: string;
  roomId: string;
  date: string; // AAAA-MM-DD
  time: string; // HH:mm
  format: Format;
  language: Language;
  price: number; // inteira, em reais
}

export type SeatKind = 'standard' | 'premium' | 'couple' | 'accessible' | 'vip';

export interface Seat {
  id: string;
  row: string;
  number: number;
  kind: SeatKind;
  /** Posição na grade, para corredores. */
  col: number;
  pairId?: string;
}

export interface SeatLayout {
  kind: RoomKind;
  columns: number;
  rows: { label: string; seats: Seat[] }[];
}

export type ConcessionCategory = 'Combos' | 'Pipoca' | 'Bebidas' | 'Extras';

export interface Concession {
  id: string;
  name: string;
  description: string;
  category: ConcessionCategory;
  price: number;
}

export type HalfCategory = 'Estudante' | 'Pessoa idosa (60+)' | 'Pessoa com deficiência' | 'Jovem de baixa renda (ID Jovem)';

export interface HalfProof {
  category: HalfCategory | '';
  document: string;
  validated: boolean;
}

export interface Buyer {
  name: string;
  cpf: string;
  email: string;
  phone: string;
}

export type PaymentMethod = 'pix' | 'credit' | 'debit';

export interface PriceLine {
  label: string;
  amount: number;
}

export interface Totals {
  tickets: number;
  seatExtras: number;
  concessions: number;
  fees: number;
  discounts: PriceLine[];
  discountTotal: number;
  total: number;
}

export interface OrderSeat {
  id: string;
  kind: SeatKind;
  ticket: 'inteira' | 'meia';
  price: number;
}

export interface Order {
  id: string;
  createdAt: string;
  sessionId: string;
  session: {
    movieId: string;
    movieTitle: string;
    duration: number;
    rating: Rating;
    cinemaId: string;
    cinemaName: string;
    cinemaAddress: string;
    roomName: string;
    date: string;
    time: string;
    format: Format;
    language: Language;
  };
  seats: OrderSeat[];
  concessions: { id: string; name: string; qty: number; unit: number }[];
  totals: Totals;
  payment: { method: PaymentMethod; label: string };
  buyer: { name: string; email: string; cpfMasked: string; phone: string };
  cancelledAt?: string;
  sample?: boolean;
}

export type OrderStatus = 'Confirmado' | 'Utilizado' | 'Cancelado';
