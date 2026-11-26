export interface ProductSeed {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  tag: string | null;
}

export const products: ProductSeed[] = [
  {
    id: 'vestido-livia',
    name: 'Vestido Lívia',
    category: 'Vestidos',
    price: 489,
    imageUrl: '/images/product/vestido-livia/main.webp',
    description:
      'Crepe fluido, cintura marcada e movimento delicado para ocasiões especiais.',
    sizes: ['PP', 'P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Vinho', hex: '#813d4b' },
      { name: 'Preto', hex: '#262322' },
    ],
    tag: 'Mais vendido',
  },
  {
    id: 'blusa-aurora',
    name: 'Blusa Aurora',
    category: 'Blusas',
    price: 249,
    imageUrl: '/images/product/blusa-aurora/main.webp',
    description:
      'Blusa em viscose premium com decote suave e caimento impecável.',
    sizes: ['PP', 'P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Marfim', hex: '#e9e1d3' },
      { name: 'Verde oliva', hex: '#69745e' },
    ],
    tag: 'Novo',
  },
  {
    id: 'calca-milano',
    name: 'Calça Milano',
    category: 'Calças',
    price: 379,
    imageUrl: '/images/product/calca-milano/main.webp',
    description: 'Alfaiataria de cintura alta com corte reto e toque macio.',
    sizes: ['PP', 'P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Areia', hex: '#cbbda8' },
      { name: 'Preto', hex: '#262322' },
    ],
    tag: null,
  },
  {
    id: 'conjunto-celeste',
    name: 'Conjunto Celeste',
    category: 'Conjuntos',
    price: 659,
    imageUrl: '/images/product/conjunto-celeste/main.webp',
    description:
      'Duas peças coordenadas em linho misto, versáteis do dia à noite.',
    sizes: ['PP', 'P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Azul profundo', hex: '#536777' },
      { name: 'Terracota', hex: '#a65e49' },
    ],
    tag: 'Edição limitada',
  },
  {
    id: 'vestido-chiara',
    name: 'Vestido Chiara',
    category: 'Vestidos',
    price: 549,
    imageUrl: '/images/product/vestido-chiara/main.webp',
    description:
      'Modelagem envelope e estampa botânica exclusiva em tecido leve.',
    sizes: ['PP', 'P', 'M', 'G', 'GG'],
    colors: [{ name: 'Floral', hex: '#9a7460' }],
    tag: null,
  },
  {
    id: 'blusa-luce',
    name: 'Blusa Luce',
    category: 'Blusas',
    price: 289,
    imageUrl: '/images/product/blusa-luce/main.webp',
    description:
      'Tricot leve com textura delicada e acabamento feito para durar.',
    sizes: ['PP', 'P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Off-white', hex: '#e9e4dc' },
      { name: 'Caramelo', hex: '#a57955' },
    ],
    tag: null,
  },
  {
    id: 'saia-firenze',
    name: 'Saia Firenze',
    category: 'Saias',
    price: 329,
    imageUrl: '/images/product/saia-firenze/main.webp',
    description: 'Saia midi plissada com cintura confortável e balanço sutil.',
    sizes: ['PP', 'P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Café', hex: '#6f5344' },
      { name: 'Champagne', hex: '#d8c8ad' },
    ],
    tag: null,
  },
  {
    id: 'bolsa-amalfi',
    name: 'Bolsa Amalfi',
    category: 'Acessórios',
    price: 419,
    imageUrl: '/images/product/bolsa-amalfi/main.webp',
    description:
      'Bolsa estruturada em material macio, com alça ajustável e espaço essencial.',
    sizes: ['Único'],
    colors: [
      { name: 'Caramelo', hex: '#a57955' },
      { name: 'Preto', hex: '#262322' },
    ],
    tag: 'Favorito',
  },
];
