export type Artwork = {
  id: string;
  title: string;
  artist: string;
  technique: string;
  dimensions: string;
  price: number;
  installments: string;
  images: string[];
  aspectRatio: number;
  hasOwnFrame?: boolean;
  finishNote?: string;
  description: string;
};

export const ARTWORKS: Artwork[] = [
  {
    id: "olhos-1",
    title: "Olhos I",
    artist: "Jamile Elias",
    technique: "Acrílica",
    dimensions: "45 cm × 45 cm",
    price: 870,
    installments: "5x de R$ 174,00",
    images: ["/assets/acervo/olhos-1.png"],
    aspectRatio: 1,
    hasOwnFrame: false,
    description:
      "Composição figurativa de olhar expressivo em planos cromáticos terrosos e vibrantes, explorando presença e contraste sobre tela.",
  },
  {
    id: "aura-quadriptico",
    title: "Aura Quadríptico",
    artist: "Elvio Nobrega",
    technique: "Aquarela",
    dimensions: "28,5 cm × 37,5 cm",
    price: 2310,
    installments: "5x de R$ 462,00",
    images: ["/assets/acervo/aura-quadriptico.png"],
    aspectRatio: 28.5 / 37.5,
    hasOwnFrame: true,
    description:
      "Transparências orgânicas em verdes e amarelos luminosos com grafismos sutis, revelando a fluidez e a delicadeza da aquarela contemporânea.",
  },
  {
    id: "pulso",
    title: "Pulso",
    artist: "Dani Braido",
    technique: "Acrílica",
    dimensions: "23 cm × 23 cm (cada)",
    price: 1960,
    installments: "5x de R$ 392,00",
    images: [
      "/assets/acervo/pulso-1.png",
      "/assets/acervo/pulso-2.png",
      "/assets/acervo/pulso-3.png",
      "/assets/acervo/pulso-4.png",
    ],
    aspectRatio: 1,
    hasOwnFrame: true,
    finishNote: "Conjunto com 4 obras (23 × 23 cm cada)",
    description:
      "Conjunto harmônico de quatro telas abstratas que dialogam entre ocre, azul mineral, terracota e índigo, trazendo ritmo e movimento ao ambiente.",
  },
  {
    id: "olhos-2",
    title: "Olhos II",
    artist: "Jamile Elias",
    technique: "Acrílica",
    dimensions: "45 cm × 45 cm",
    price: 870,
    installments: "5x de R$ 174,00",
    images: ["/assets/acervo/olhos-2.png"],
    aspectRatio: 1,
    hasOwnFrame: false,
    description:
      "Continuidade da série Olhos, sobrepondo geometrias suaves e três olhares intensos em paleta quente e contemporânea.",
  },
  {
    id: "verte-pantone",
    title: "Verte | Série Pantone",
    artist: "Tatá Menotti",
    technique: "Acrílica + minerais",
    dimensions: "60 cm × 80 cm",
    price: 970,
    installments: "5x de R$ 194,00",
    images: ["/assets/acervo/verte-pantone.png"],
    aspectRatio: 60 / 80,
    hasOwnFrame: false,
    description:
      "Superfície monocromática de rica textura mineral em verde oliva, evocando calma tátil e sofisticação minimalista.",
  },
  {
    id: "peach-pantone",
    title: "Peach | Série Pantone",
    artist: "Tatá Menotti",
    technique: "Acrílica + minerais",
    dimensions: "60 cm × 80 cm",
    price: 970,
    installments: "5x de R$ 194,00",
    images: ["/assets/acervo/peach-pantone.png"],
    aspectRatio: 60 / 80,
    hasOwnFrame: false,
    description:
      "Obra tátil em tom terroso acolhedor, combinando pigmento acrílico e carga mineral para criar profundidade sutil sob a luz natural.",
  },
  {
    id: "cubo-blue",
    title: "Cubo Blue | Série Formas",
    artist: "Tatá Menotti",
    technique: "Acrílica",
    dimensions: "70 cm × 90 cm",
    price: 1430,
    installments: "5x de R$ 286,00",
    images: ["/assets/acervo/cubo-blue.png"],
    aspectRatio: 70 / 90,
    hasOwnFrame: false,
    description:
      "Formas orgânicas e sobreposições arquitetônicas em branco texturizado, ocre e tons terrosos, em escala marcante para espaços amplos.",
  },
  {
    id: "silencio-azul",
    title: "Silêncio Azul",
    artist: "Cibelle Amendola",
    technique: "Colagem",
    dimensions: "53 cm × 63 cm",
    price: 980,
    installments: "5x de R$ 196,00",
    images: ["/assets/acervo/silencio-azul.png"],
    aspectRatio: 53 / 63,
    hasOwnFrame: true,
    description:
      "Paisagem minimalista em colagem de precisão poética, unindo horizonte silencioso, sol dourado e figura contemplativa.",
  },
  {
    id: "entre-ondas",
    title: "Entre Ondas",
    artist: "Cibelle Amendola",
    technique: "Colagem",
    dimensions: "39 cm × 45 cm",
    price: 780,
    installments: "5x de R$ 156,00",
    images: ["/assets/acervo/entre-ondas.png"],
    aspectRatio: 39 / 45,
    hasOwnFrame: true,
    description:
      "Recortes gráficos em azul intenso e sol vibrante criam uma narrativa leve e contemplativa sobre o mar em movimento.",
  },
  {
    id: "spikes-formas",
    title: "Spikes | Série Formas",
    artist: "Jamile Elias",
    technique: "Acrílica",
    dimensions: "38 cm × 52 cm",
    price: 630,
    installments: "5x de R$ 126,00",
    images: ["/assets/acervo/spikes-formas.png"],
    aspectRatio: 38 / 52,
    hasOwnFrame: false,
    description:
      "Relevo escultórico em acrílica verde fosco onde dezenas de pontos tridimensionais criam ritmo visual e jogos delicados de sombra.",
  },
  {
    id: "orange-ball",
    title: "Orange Ball | Série Formas",
    artist: "Jamile Elias",
    technique: "Acrílica + Assemblagem",
    dimensions: "31 cm × 31 cm",
    price: 870,
    installments: "5x de R$ 174,00",
    images: ["/assets/acervo/orange-ball.png"],
    aspectRatio: 1,
    hasOwnFrame: true,
    finishNote: "Caixaria de acrílico",
    description:
      "Assemblagem tridimensional em laranja intenso acomodada em caixaria de acrílico, unindo pintura tátil e geometria escultural.",
  },
];

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatBRL(value: number) {
  return brl.format(value);
}

export function cashDiscountPrice(price: number) {
  return price * 0.95;
}
