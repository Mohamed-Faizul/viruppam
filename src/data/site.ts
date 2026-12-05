export const SITE = {
  name: "VIRUPPAM",
  subtitle: "Cold Pressed Oils",
  tagline: "Tradition in every drop",
  announcement:
    "Freshly pressed every week in Theni · Distributor enquiries welcome",
  eyebrow: "Cold Pressed · Wood Pressed · Theni, Tamil Nadu",
  description:
    "Unrefined cold-pressed and wood-pressed groundnut, sesame and coconut oils, slowly pressed from sun-dried seeds in Theni, Tamil Nadu.",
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
  copyright: `© ${new Date().getFullYear()} VIRUPPAM. All rights reserved.`,
  madeIn: "Made with care in Theni, Tamil Nadu",
} as const;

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
