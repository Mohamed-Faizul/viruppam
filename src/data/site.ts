export const SITE = {
  name: "MEIMAI OILS",
  subtitle: "Pure Traditional Oils",
  tagline: "Tradition in every drop",
  website: "https://www.meimaioils.com/",
  announcement:
    "Freshly pressed every week in Theni · Distributor enquiries welcome",
  eyebrow: "Cold Pressed · Wood Pressed · Theni, Tamil Nadu",
  description:
    "MEIMAI OILS — Unrefined cold-pressed and wood-pressed groundnut, sesame and coconut oils, slowly pressed from sun-dried seeds in Theni, Tamil Nadu.",
  footerBio:
    "VIRUPPAM makes unrefined groundnut, sesame and coconut oils in Theni, Tamil Nadu — sun-dried seeds, slow chekku pressing and natural filtering. Nothing added, nothing taken away.",
  phone: "+91 76397 81546",
  phoneHref: "tel:+917639781546",
  whatsappNumber: "917639781546",
  email: "ksoilmill2018@gmail.com",
  emailHref: "mailto:ksoilmill2018@gmail.com",
  hours: "Mon – Sat, 9:00 AM – 7:00 PM",
  officeAddress:
    "15/4/12A/3, SAR Complex, 1st Floor, Boothipuram Road, Theni – 625531, Tamil Nadu, India",
  millAddress:
    "No. 487, Muthalakkampatti, Vaigai Dam, Periyakulam, Theni District, Tamil Nadu",
  copyright: `© ${new Date().getFullYear()} MEIMAI OILS. All rights reserved.`,
  madeIn: "Made with care in Theni, Tamil Nadu",
} as const;

export const OUR_BRANDS = [
  {
    number: "01",
    slug: "kavigai",
    name: "Kavigai Wood Pressed Oil",
    tamilName: "கவிகை மரச்செக்கு எண்ணெய்",
    badge: "Since 1999 · Wood Pressed",
    tagline: "Traditional vagai-wood mara chekku oils crafted at cool temperature.",
    image: "/images/kavigai-groundnut-1l-front.webp",
    url: "https://www.meimaioils.com/kavigai.html",
    catalogHref: "/brands#kavigai-packs",
  },
  {
    number: "02",
    slug: "viruppam",
    name: "Viruppam Chekku Oil",
    tamilName: "விருப்பம் செக்கு எண்ணெய்",
    badge: "AGMARK · Chekku Pressed",
    tagline: "Unrefined everyday groundnut, sesame & coconut chekku oils from Theni.",
    image: "/images/brand-viruppam.webp",
    url: "https://www.meimaioils.com/viruppam.html",
    catalogHref: "/products?method=WOOD_PRESSED",
  },
  {
    number: "03",
    slug: "natrinai",
    name: "Natrinai Oil",
    tamilName: "நற்றிணை எண்ணெய்",
    badge: "Pure Traditional Oil",
    tagline: "Heritage Tamil kitchen oils pressed from hand-sorted, sun-dried seeds.",
    image: "/images/brand-natrinai.webp",
    url: "https://www.meimaioils.com/natrinai.html",
    catalogHref: "/brands#natrinai-packs",
  },
] as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Our Oils", href: "/products" },
  { label: "Our Process", href: "/process" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "Distributors", href: "/distributor" },
  { label: "Contact", href: "/contact" },
] as const;

export const FOOTER_EXPLORE_LINKS = [
  { label: "Our Oils", href: "/products" },
  { label: "Our Brands", href: "/brands" },
  { label: "Our Process", href: "/process" },
  { label: "Gallery", href: "/gallery" },
  { label: "About Us", href: "/about" },
  { label: "Become a Distributor", href: "/distributor" },
  { label: "FAQs", href: "/faq" },
] as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
