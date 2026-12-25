export type OilCategory = "groundnut" | "sesame" | "coconut";
export type PressingMethod = "COLD_PRESSED" | "WOOD_PRESSED";

export interface ProductVariant {
  label: string;
  price: number;
  mrp: number;
  inStock: boolean;
  image?: string;
}

export interface OilProduct {
  slug: string;
  name: string;
  shortName: string;
  tamilName: string;
  category: OilCategory;
  method: PressingMethod;
  methodLabel: string;
  tagline: string;
  shortDescription: string;
  fullStory: string;
  benefits: string[];
  bestFor: string[];
  shelfLife: string;
  image: string;
  accent: {
    oilTop: string;
    oilMid: string;
    oilDeep: string;
    highlight: string;
    glow: string;
    badgeBg: string;
    badgeText: string;
  };
  variants: ProductVariant[];
}

export const OIL_THEMES: Record<
  OilCategory,
  {
    name: string;
    tamilShort: string;
    oilTop: string;
    oilMid: string;
    oilDeep: string;
    highlight: string;
    glow: string;
    badgeBg: string;
    badgeText: string;
    tempLabel: string;
    aromaNote: string;
  }
> = {
  coconut: {
    name: "Coconut",
    tamilShort: "தேங்காய்",
    oilTop: "#FFFEF8",
    oilMid: "#F3E9CB",
    oilDeep: "#D8C594",
    highlight: "#FFFFFF",
    glow: "rgba(235, 217, 168, 0.55)",
    badgeBg: "#F3ECDA",
    badgeText: "#4A4B40",
    tempLabel: "≤ 38°C Cool Press",
    aromaNote: "Sweet fresh copra",
  },
  groundnut: {
    name: "Groundnut",
    tamilShort: "கடலை",
    oilTop: "#FCE07B",
    oilMid: "#E2A62C",
    oilDeep: "#A66A0F",
    highlight: "#FFF6CC",
    glow: "rgba(214, 161, 59, 0.55)",
    badgeBg: "#F7EBD2",
    badgeText: "#7C520C",
    tempLabel: "≤ 40°C Cool Press",
    aromaNote: "Warm roasted nutty",
  },
  sesame: {
    name: "Sesame",
    tamilShort: "நல்லெண்ணெய்",
    oilTop: "#E8A24A",
    oilMid: "#BC6418",
    oilDeep: "#6E3107",
    highlight: "#FFE4BA",
    glow: "rgba(188, 100, 24, 0.52)",
    badgeBg: "#F4E1CE",
    badgeText: "#6E3107",
    tempLabel: "≤ 42°C Cool Press",
    aromaNote: "Deep toasted amber",
  },
};

export const PRODUCTS: OilProduct[] = [
  {
    slug: "cold-pressed-groundnut-oil",
    name: "Wood Pressed Groundnut Oil",
    shortName: "Groundnut Oil",
    tamilName: "செக்கு கடலை எண்ணெய்",
    category: "groundnut",
    method: "WOOD_PRESSED",
    methodLabel: "Wood Pressed",
    tagline: "Golden, nutty and full of character",
    shortDescription:
      "Slow-pressed from sun-dried groundnuts at low temperature, so the natural aroma and nutrients stay in the bottle.",
    fullStory:
      "Our groundnut oil begins with plump, hand-sorted kernels that are sun-dried and gently de-shelled before pressing. Extracted slowly at low temperature and left to settle naturally, it keeps the deep golden colour and warm, nutty taste that refined oils lose. It is a dependable everyday oil for deep frying, sautéing and making crisp dosas.",
    benefits: [
      "Naturally rich in Vitamin E and antioxidants",
      "Source of heart-friendly mono-unsaturated fats",
      "High smoke point — ideal for Indian frying",
      "No chemicals, no bleaching, no preservatives",
    ],
    bestFor: ["Deep frying", "Crisp dosas", "Everyday tadka", "Poriyal & sautéing"],
    shelfLife: "6 months from the date of packing",
    image: "/images/viruppam-groundnut-1l-front.webp",
    accent: OIL_THEMES.groundnut,
    variants: [
      {
        label: "250 ml pouch",
        price: 73,
        mrp: 73,
        inStock: true,
        image: "/images/viruppam-groundnut-250ml-pouch-front.webp",
      },
      {
        label: "500 ml",
        price: 190,
        mrp: 210,
        inStock: true,
        image: "/images/viruppam-groundnut-500ml-front.webp",
      },
      {
        label: "1 L",
        price: 360,
        mrp: 400,
        inStock: true,
        image: "/images/viruppam-groundnut-1l-front.webp",
      },
      {
        label: "5 L",
        price: 1700,
        mrp: 1900,
        inStock: true,
        image: "/images/viruppam-groundnut-5l-front.webp",
      },
      {
        label: "15 kg",
        price: 5146,
        mrp: 5146,
        inStock: true,
        image: "/images/viruppam-groundnut-15kg-label.webp",
      },
    ],
  },
  {
    slug: "cold-pressed-sesame-oil",
    name: "Wood Pressed Sesame Oil",
    shortName: "Sesame Oil",
    tamilName: "செக்கு நல்லெண்ணெய்",
    category: "sesame",
    method: "WOOD_PRESSED",
    methodLabel: "Wood Pressed",
    tagline: "The good oil — just as the name says",
    shortDescription:
      "Aromatic gingelly oil pressed slowly from cleaned, sun-dried sesame seeds, the way Tamil households have always made it.",
    fullStory:
      "Nallennai — literally 'good oil' — has a place in every Tamil kitchen and every Saturday oil bath. We press carefully cleaned sesame seeds slowly at low temperature, then let the oil rest and filter naturally. The result is a clear, amber oil with a gentle, toasted aroma that lifts tempering, kuzhambu and pickles.",
    benefits: [
      "Naturally contains sesamin and sesamol antioxidants",
      "Traditionally used for oil pulling and oil baths",
      "Keeps pickles fresh for longer",
      "Unrefined and free from additives",
    ],
    bestFor: ["Kuzhambu & rasam", "Idli podi drizzle", "Pickles", "Saturday oil bath"],
    shelfLife: "9 months from the date of packing",
    image: "/images/viruppam-sesame-1l-front.webp",
    accent: OIL_THEMES.sesame,
    variants: [
      {
        label: "250 ml",
        price: 135,
        mrp: 135,
        inStock: true,
        image: "/images/viruppam-sesame-250ml-front.webp",
      },
      {
        label: "500 ml",
        price: 240,
        mrp: 270,
        inStock: true,
        image: "/images/viruppam-sesame-500ml-front.webp",
      },
      {
        label: "1 L",
        price: 460,
        mrp: 520,
        inStock: true,
        image: "/images/viruppam-sesame-1l-front.webp",
      },
      {
        label: "5 L",
        price: 2200,
        mrp: 2450,
        inStock: true,
        image: "/images/viruppam-sesame-5l-front.webp",
      },
      {
        label: "15 kg",
        price: 7791,
        mrp: 7791,
        inStock: true,
        image: "/images/viruppam-sesame-15kg-label.webp",
      },
    ],
  },
  {
    slug: "cold-pressed-coconut-oil",
    name: "Wood Pressed Coconut Oil",
    shortName: "Coconut Oil",
    tamilName: "செக்கு தேங்காய் எண்ணெய்",
    category: "coconut",
    method: "WOOD_PRESSED",
    methodLabel: "Wood Pressed",
    tagline: "Fresh from the copra, pure in every drop",
    shortDescription:
      "Crystal-clear coconut oil pressed from sun-dried copra, with a fresh coconut fragrance for the kitchen and for care.",
    fullStory:
      "We use well-dried, high-quality copra and press it slowly without heat or solvents. The oil is allowed to settle and is filtered naturally, giving a clear oil with a clean, sweet coconut scent. Use it for Kerala-style cooking, sweets, and as a gentle oil for hair and skin.",
    benefits: [
      "Naturally rich in medium-chain fatty acids (MCTs)",
      "Contains lauric acid",
      "Nourishes hair and skin",
      "Unrefined, unbleached, no added fragrance",
    ],
    bestFor: ["Coastal cooking", "Avial & sweets", "Hair care", "Skin nourishment"],
    shelfLife: "12 months from the date of packing",
    image: "/images/viruppam-coconut-1l-front.webp",
    accent: OIL_THEMES.coconut,
    variants: [
      {
        label: "250 ml",
        price: 168,
        mrp: 168,
        inStock: true,
        image: "/images/viruppam-coconut-250ml-front.webp",
      },
      {
        label: "500 ml",
        price: 230,
        mrp: 260,
        inStock: true,
        image: "/images/viruppam-coconut-500ml-front.webp",
      },
      {
        label: "1 L",
        price: 440,
        mrp: 490,
        inStock: true,
        image: "/images/viruppam-coconut-1l-front.webp",
      },
      {
        label: "5 L",
        price: 2100,
        mrp: 2350,
        inStock: true,
        image: "/images/viruppam-coconut-5l-front.webp",
      },
      {
        label: "15 kg",
        price: 9922,
        mrp: 9922,
        inStock: true,
        image: "/images/viruppam-coconut-15kg-label.webp",
      },
    ],
  },
  {
    slug: "wood-pressed-groundnut-oil",
    name: "Wood Pressed Groundnut Oil",
    shortName: "Groundnut Oil",
    tamilName: "மரச்செக்கு கடலை எண்ணெய்",
    category: "groundnut",
    method: "WOOD_PRESSED",
    methodLabel: "Wood Pressed",
    tagline: "Pressed in a wooden chekku, the slow way",
    shortDescription:
      "Groundnut oil extracted in a traditional wooden chekku for the deepest flavour and the gentlest, coolest press.",
    fullStory:
      "In a wooden chekku a heavy wooden pestle turns slowly inside a wooden mortar, so the seeds are crushed with very little friction heat. This traditional method yields less oil, but the oil it gives carries an unmistakable rich taste and aroma. Our wood-pressed groundnut oil is settled for days and filtered through cloth before bottling.",
    benefits: [
      "Extracted at the lowest temperatures of any method",
      "Retains natural flavour, colour and nutrients",
      "No heat, no chemicals, no refining",
      "Made in small batches",
    ],
    bestFor: ["Festive frying", "Traditional tempering", "Chutneys", "Roasting"],
    shelfLife: "6 months from the date of packing",
    image: "/images/oil-groundnut.webp",
    accent: OIL_THEMES.groundnut,
    variants: [
      { label: "500 ml", price: 210, mrp: 235, inStock: true },
      { label: "1 L", price: 400, mrp: 450, inStock: true },
    ],
  },
  {
    slug: "wood-pressed-sesame-oil",
    name: "Wood Pressed Sesame Oil",
    shortName: "Sesame Oil",
    tamilName: "மரச்செக்கு நல்லெண்ணெய்",
    category: "sesame",
    method: "WOOD_PRESSED",
    methodLabel: "Wood Pressed",
    tagline: "Heritage nallennai from the wooden chekku",
    shortDescription:
      "Slow, wood-pressed gingelly oil — deep in aroma and made in small batches.",
    fullStory:
      "Sesame seeds are cleaned, sun-dried and pressed in a wooden chekku, exactly as our grandparents did. The slow press keeps the oil cool and the aroma intact. After pressing, the oil settles naturally for several days before it is filtered and bottled.",
    benefits: [
      "Rich in natural antioxidants",
      "Traditional choice for oil pulling and oil baths",
      "Full-bodied flavour for pickles and kuzhambu",
      "Small-batch, unrefined",
    ],
    bestFor: ["Vatha kuzhambu", "Oil pulling", "Homemade pickles", "Oil baths"],
    shelfLife: "9 months from the date of packing",
    image: "/images/oil-sesame.webp",
    accent: OIL_THEMES.sesame,
    variants: [
      { label: "500 ml", price: 270, mrp: 300, inStock: true },
      { label: "1 L", price: 520, mrp: 580, inStock: true },
    ],
  },
  {
    slug: "wood-pressed-coconut-oil",
    name: "Wood Pressed Coconut Oil",
    shortName: "Coconut Oil",
    tamilName: "மரச்செக்கு தேங்காய் எண்ணெய்",
    category: "coconut",
    method: "WOOD_PRESSED",
    methodLabel: "Wood Pressed",
    tagline: "Gentle, fragrant, wood-pressed purity",
    shortDescription:
      "Coconut oil slowly pressed from sun-dried copra in a wooden chekku — clear, fragrant and naturally pure.",
    fullStory:
      "Our wood-pressed coconut oil uses carefully dried copra pressed slowly in a wooden chekku. With almost no heat during extraction, the oil keeps its fresh coconut fragrance and natural goodness. Ideal for cooking, and a favourite for hair and skin care.",
    benefits: [
      "Cool extraction preserves natural goodness",
      "Fresh coconut aroma",
      "Excellent for hair and skin",
      "No additives or preservatives",
    ],
    bestFor: ["Baby & skin care", "Hair oil", "Traditional sweets", "Kerala dishes"],
    shelfLife: "12 months from the date of packing",
    image: "/images/oil-coconut.webp",
    accent: OIL_THEMES.coconut,
    variants: [
      { label: "500 ml", price: 250, mrp: 280, inStock: true },
      { label: "1 L", price: 480, mrp: 530, inStock: true },
    ],
  },
];

export function getProductBySlug(slug: string): OilProduct | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getPrimaryProductByCategory(category: OilCategory): OilProduct {
  return PRODUCTS.find(
    (p) => p.category === category && p.slug.startsWith("cold-pressed-")
  ) ?? PRODUCTS[0];
}

export function getProductByCategoryAndMethod(
  category: OilCategory,
  method: PressingMethod
): OilProduct {
  return (
    PRODUCTS.find((p) => p.category === category && p.method === method) ??
    getPrimaryProductByCategory(category)
  );
}

export function getSavingsPercent(price: number, mrp: number): number {
  if (mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
