import type { OilCategory } from "./products";

export interface StoryStep {
  id: string;
  num: string;
  title: string;
  tamil: string;
  description: string;
  detail: string;
  oilMood: OilCategory | "chekku";
  image: string;
  stat: string;
}

export const STORY_STEPS: StoryStep[] = [
  {
    id: "coconut",
    num: "01",
    title: "Coconut",
    tamil: "கொப்பரைத் தேங்காய்",
    description:
      "Mature coconuts are split and the copra is sun-dried until it is ready to press — the source of our clear, fragrant coconut oil.",
    detail: "Picked from Vaigai valley groves & sun-cured naturally.",
    oilMood: "coconut",
    image: "/images/oil-coconut.webp",
    stat: "Crystal-clear · 12 mo shelf life",
  },
  {
    id: "groundnut",
    num: "02",
    title: "Groundnut",
    tamil: "நிலக்கடலை",
    description:
      "Plump groundnut kernels are de-shelled and hand-sorted, giving our golden oil its warm, nutty depth.",
    detail: "Only whole, unbroken, mature kernels enter the chekku.",
    oilMood: "groundnut",
    image: "/images/oil-groundnut.webp",
    stat: "Rich Vitamin E · High smoke point",
  },
  {
    id: "sesame",
    num: "03",
    title: "Sesame",
    tamil: "எள் · நல்லெண்ணெய்",
    description:
      "Tiny sesame seeds are cleaned and dried for nallennai — the 'good oil' at the heart of every Tamil kitchen.",
    detail: "Pressed slowly with traditional palm-jaggery balance.",
    oilMood: "sesame",
    image: "/images/oil-sesame.webp",
    stat: "Natural sesamin · Deep aroma",
  },
  {
    id: "chekku",
    num: "04",
    title: "The Chekku",
    tamil: "மரச்செக்கு",
    description:
      "A slow-turning press crushes the seeds without heat, so the oil keeps its natural aroma, colour and nutrients.",
    detail: "Wooden mara chekku & rotary cold press at low RPM.",
    oilMood: "chekku",
    image: "/images/chekku-mill.webp",
    stat: "Zero solvents · Zero bleaching",
  },
];

export interface ProcessStage {
  num: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  image: string;
  metric: string;
}

export const PROCESS_STAGES: ProcessStage[] = [
  {
    num: "01",
    title: "Raw Materials",
    shortLabel: "Harvest",
    subtitle: "Direct from farmers around Theni & Vaigai Dam",
    description:
      "We buy coconut, groundnut and sesame directly from farmers around Theni and the Vaigai Dam. Only mature, well-formed seeds and copra make it into a VIRUPPAM batch.",
    image: "/images/vaigai-farm.webp",
    metric: "100% single-seed batches",
  },
  {
    num: "02",
    title: "Preparation",
    shortLabel: "Sun-Dry",
    subtitle: "Cleaned, sun-dried & sorted by hand",
    description:
      "Seeds are cleaned, sun-dried to bring moisture down naturally, de-shelled and hand-sorted to remove stones, broken and discoloured seeds before they reach the press.",
    image: "/images/sun-drying.webp",
    metric: "Natural Theni sunlight",
  },
  {
    num: "03",
    title: "Traditional Extraction",
    shortLabel: "Press",
    subtitle: "Slow wooden mara chekku & cold-press chekku",
    description:
      "The seeds are pressed slowly in our wooden mara chekku and cold-press chekkus. Low speed means low heat, so the oil keeps its natural aroma, colour and nutrients.",
    image: "/images/chekku-mill.webp",
    metric: "Low RPM · Cool extraction",
  },
  {
    num: "04",
    title: "Filtration",
    shortLabel: "Settle",
    subtitle: "Resting naturally & muslin cloth filtering",
    description:
      "Fresh oil rests for several days so sediment settles on its own, then it is filtered through cloth. No chemicals, bleaching or deodorising — ever.",
    image: "/images/filtration.webp",
    metric: "3–5 days gravity settling",
  },
  {
    num: "05",
    title: "Packaging",
    shortLabel: "Seal",
    subtitle: "Sealed immediately with batch & packing date",
    description:
      "The clear oil flows into clean bottles in our packing room and is sealed immediately to lock in freshness, then labelled with the batch and packing date.",
    image: "/images/bottling.webp",
    metric: "Fresh weekly batches",
  },
];

export const COMPARISON_ROWS = [
  {
    attribute: "Extraction temperature",
    viruppam: "Low, no external heat",
    refined: "High heat & solvents",
  },
  {
    attribute: "Chemicals used",
    viruppam: "None",
    refined: "Hexane, bleach, deodorisers",
  },
  {
    attribute: "Natural aroma & colour",
    viruppam: "Retained",
    refined: "Stripped away",
  },
  {
    attribute: "Nutrients & antioxidants",
    viruppam: "Naturally retained",
    refined: "Largely lost",
  },
  {
    attribute: "Preservatives",
    viruppam: "None",
    refined: "Often added",
  },
] as const;

export const WHY_PILLARS = [
  {
    num: "01",
    title: "Traditional Extraction",
    description:
      "Slow chekku and wooden mara chekku pressing keeps heat away from the oil.",
    tag: "Cool Press",
  },
  {
    num: "02",
    title: "Carefully Selected Ingredients",
    description:
      "Seeds bought directly from farmers around Theni, hand-sorted before pressing.",
    tag: "Vaigai Origin",
  },
  {
    num: "03",
    title: "Quality-Focused Processing",
    description:
      "Natural settling and cloth filtering — no chemicals, bleaching or deodorising.",
    tag: "Unrefined",
  },
  {
    num: "04",
    title: "Hygienic Packaging",
    description:
      "Bottled and sealed in a clean packing room, labelled with batch and date.",
    tag: "Weekly Seal",
  },
  {
    num: "05",
    title: "Authentic Taste",
    description:
      "The deep aroma and flavour that refined oils simply cannot match.",
    tag: "True Aroma",
  },
] as const;

export type GalleryCategory =
  | "All"
  | "Raw Materials"
  | "Traditional Extraction"
  | "Manufacturing"
  | "Packaging"
  | "Products";

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, "All">;
  caption: string;
  image: string;
  aspect: "wide" | "tall" | "square";
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "All",
  "Raw Materials",
  "Traditional Extraction",
  "Manufacturing",
  "Packaging",
  "Products",
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "vaigai-harvest",
    title: "Sun-dried copra near Vaigai Dam",
    category: "Raw Materials",
    caption: "Split coconuts drying naturally under the morning Theni sun.",
    image: "/images/vaigai-farm.webp",
    aspect: "wide",
  },
  {
    id: "hand-sorted",
    title: "Hand-sorted seeds & kernels",
    category: "Raw Materials",
    caption: "Plump groundnuts, copra and cleaned sesame inspected by hand.",
    image: "/images/sun-drying.webp",
    aspect: "square",
  },
  {
    id: "wooden-chekku",
    title: "The wooden mara chekku",
    category: "Traditional Extraction",
    caption: "Carved vagai wood press releasing luminous golden oil at low speed.",
    image: "/images/chekku-mill.webp",
    aspect: "wide",
  },
  {
    id: "natural-filtration",
    title: "Muslin cloth filtration",
    category: "Manufacturing",
    caption: "Gravity-settled unrefined oil passing gently through pure cotton cloth.",
    image: "/images/filtration.webp",
    aspect: "square",
  },
  {
    id: "kitchen-tadka",
    title: "Pure from the first pour",
    category: "Manufacturing",
    caption: "Aromatic golden ribbon warming fresh curry leaves and mustard seeds.",
    image: "/images/kitchen-pour.webp",
    aspect: "square",
  },
  {
    id: "bottling-line",
    title: "Three-oil fresh batch bottling",
    category: "Packaging",
    caption: "Crystal coconut, golden groundnut and amber sesame sealed fresh weekly.",
    image: "/images/bottling.webp",
    aspect: "wide",
  },
  {
    id: "product-groundnut",
    title: "Cold Pressed Groundnut Oil",
    category: "Products",
    caption: "Warm sunlit honey-gold oil with rich nutty aroma.",
    image: "/images/oil-groundnut.webp",
    aspect: "square",
  },
  {
    id: "product-sesame",
    title: "Cold Pressed Sesame Oil",
    category: "Products",
    caption: "Traditional amber nallennai crafted for Tamil kitchens.",
    image: "/images/oil-sesame.webp",
    aspect: "square",
  },
  {
    id: "product-coconut",
    title: "Cold Pressed Coconut Oil",
    category: "Products",
    caption: "Clear, sweet-smelling oil pressed from sun-cured copra.",
    image: "/images/oil-coconut.webp",
    aspect: "square",
  },
];

export const FAQS = [
  {
    question:
      "What is the difference between cold-pressed and wood-pressed oil?",
    answer:
      "Both are cold-press methods that extract oil without external heat or chemicals. Wood-pressed (mara chekku) oil is made in a traditional wooden mortar and pestle that turns very slowly, so it stays the coolest. Our cold-pressed oils use a modern rotary chekku that also runs at low speed and low temperature.",
  },
  {
    question: "Why does your oil look cloudy or have sediment at the bottom?",
    answer:
      "Because it's unrefined. Natural oils can carry tiny particles from the seed, which settle over time. This is a sign of a minimally processed oil and is completely safe.",
  },
  {
    question: "Why does the coconut oil turn solid?",
    answer:
      "Pure coconut oil solidifies below roughly 24°C. Simply place the bottle in warm water for a few minutes and it will turn liquid again.",
  },
  {
    question: "Can I use cold-pressed oil for deep frying?",
    answer:
      "Yes. Groundnut oil in particular has a high smoke point and is excellent for Indian deep frying. Avoid reusing any oil many times.",
  },
  {
    question: "Do you supply in bulk or offer distributorship?",
    answer:
      "Yes. We supply larger packs and work with distributors and retailers. Please use the distributor form or call us to discuss your requirement.",
  },
  {
    question: "How long does the oil last?",
    answer:
      "Groundnut oil is best within 6 months, sesame within 9 months and coconut within 12 months of packing, when stored away from heat and sunlight.",
  },
] as const;

export const BUSINESS_TYPES = [
  "Retail store / Supermarket",
  "Organic / Health store",
  "Wholesale distributor",
  "Restaurant / Hotel / Caterer",
  "Online seller",
  "Other",
] as const;

export const DISTRIBUTOR_BENEFITS = [
  {
    title: "Healthy margins",
    description: "Competitive pricing that rewards growth.",
  },
  {
    title: "Reliable supply",
    description: "Fresh batches dispatched on a predictable schedule.",
  },
  {
    title: "Marketing support",
    description: "Shelf material, product information and social content.",
  },
  {
    title: "A partner, not a vendor",
    description: "Direct access to our team for anything you need.",
  },
] as const;

export const ABOUT_VALUES = [
  {
    num: "01",
    title: "Farmer first",
    description:
      "We buy directly from growers around the Vaigai Dam and pay fairly for quality seed.",
  },
  {
    num: "02",
    title: "Purity, always",
    description:
      "No refining, bleaching, blending or preservatives — in any bottle, ever.",
  },
  {
    num: "03",
    title: "Made with care",
    description:
      "Small batches, pressed slowly and checked by hand before packing.",
  },
] as const;
