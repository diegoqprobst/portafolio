export type FeaturedWork = {
  title: string;
  year: string;
  client: string;
  service: { en: string; es: string };
  outcome: { en: string; es: string };
  image: string;
  href: string;
  kind: "case-study" | "document";
};

export const FEATURED_WORK: FeaturedWork[] = [
  {
    title: "Kelvin — Video Player for Looking at Light",
    year: "2026",
    client: "Personal project · Video.js v10",
    service: {
      en: "Interface design · Front-end engineering · Accessibility",
      es: "Diseño de interfaz · Desarrollo front-end · Accesibilidad",
    },
    outcome: {
      en: "Designed and built a video player skin that turns a paused frame into a catalog page: a loupe that reads colour and temperature, a colour timeline and notes.",
      es: "Diseñé y construí un reproductor de video que convierte un fotograma en pausa en una página de catálogo: una lupa que lee color y temperatura, una línea de tiempo de color y notas.",
    },
    image: "/assets/projects/kelvin-cover.jpg",
    href: "/kelvin",
    kind: "case-study",
  },
  {
    title: "Saratoga Public Lighting Submittal",
    year: "2026",
    client: "Public infrastructure · United States",
    service: {
      en: "Technical research · Compliance · Editorial design",
      es: "Investigación técnica · Cumplimiento · Diseño editorial",
    },
    outcome: {
      en: "Turned fragmented product data into a committee-ready bid package aligned with municipal, IES and NFPA requirements.",
      es: "Convertí datos de producto fragmentados en una propuesta lista para comité, alineada con requisitos municipales, IES y NFPA.",
    },
    image: "/assets/projects/submittal-sample.png",
    href: "/saratoga",
    kind: "case-study",
  },
  {
    title: "Luxarmonie — Catalog Audit",
    year: "2026",
    client: "Lighting e-commerce · France",
    service: {
      en: "Catalog audit · Product data · AI workflow",
      es: "Auditoría de catálogo · Datos de producto · Flujo con IA",
    },
    outcome: {
      en: "Rebuilt the technical data of a 170-product catalog; returns fell from 33% to 14% and monthly sales grew from €30K to €45K in three months.",
      es: "Reconstruí los datos técnicos de un catálogo de 170 productos; las devoluciones bajaron de 33 % a 14 % y las ventas mensuales subieron de €30K a €45K en tres meses.",
    },
    image: "/assets/projects/luxarmonie-audit.png",
    href: "/luxarmonie",
    kind: "case-study",
  },
  {
    title: "Wellness Commerce Sales Deck",
    year: "2026",
    client: "Healthcare · B2B strategy",
    service: {
      en: "Executive storytelling · Financial modeling · Presentation design",
      es: "Narrativa ejecutiva · Modelo financiero · Diseño de presentación",
    },
    outcome: {
      en: "Built a 14-slide decision deck that connects patient journey, revenue cascade and a $15.4M commercial model.",
      es: "Construí un deck de 14 diapositivas que conecta el recorrido del paciente, la cascada de ingresos y un modelo comercial de $15,4 M.",
    },
    image: "/assets/projects/wellnova-deck-cover.png",
    href: "/wellnova-sales-deck.pdf",
    kind: "document",
  },
  {
    title: "Healthcare IT Leadership Guide",
    year: "2026",
    client: "Healthcare IT · Executive education",
    service: {
      en: "Content architecture · Editorial design · Data visualization",
      es: "Arquitectura de contenido · Diseño editorial · Visualización de datos",
    },
    outcome: {
      en: "Rebuilt raw source material into a concise 13-page publication with quantified transformation case studies.",
      es: "Reconstruí material fuente en una publicación concisa de 13 páginas con casos de transformación cuantificados.",
    },
    image: "/assets/projects/agile-cover.png",
    href: "/agile-transformation.pdf",
    kind: "document",
  },
];
