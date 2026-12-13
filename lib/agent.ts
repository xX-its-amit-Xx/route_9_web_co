// Agent-ready data: one source of truth (lib/content.ts) feeds the visible page,
// the JSON-LD, llms.txt and the sitemap, so the prices an assistant reads can
// never drift from the prices a person sees.
import { SITE, PRICING, FAQ, FOUNDING_OFFER, PROCESS } from "@/lib/content";

// PLACEHOLDER: set NEXT_PUBLIC_BOOKING_URL (Cal.com / Calendly / Google
// appointment page) to make "Book" a real calendar link. Until then booking
// falls back to a pre-filled email, which is real and works today.
export const BOOKING_URL: string =
  process.env.NEXT_PUBLIC_BOOKING_URL ||
  `mailto:${SITE.email}?subject=${encodeURIComponent("Book a free 20-minute meeting")}&body=${encodeURIComponent(
    "Shop name:\nBest day/time:\nPhone:\n",
  )}`;
export const HAS_REAL_BOOKING_LINK = Boolean(process.env.NEXT_PUBLIC_BOOKING_URL);

export const PHONE_E164 = `+1${SITE.phone.replace(/\D/g, "")}`;

function dollars(s: string): number | null {
  const m = s.replace(/,/g, "").match(/\$(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

export function jsonLd() {
  const offers = PRICING.map((p) => {
    const setup = dollars(p.setup);
    const monthly = dollars(p.monthly);
    const base = {
      "@type": "Offer",
      name: `${p.name} website plan`,
      description: p.description,
      category: "Web design and maintenance",
      url: `${SITE.domain}/#exit-2`,
      availability: "https://schema.org/InStock",
      itemOffered: {
        "@type": "Service",
        name: `${p.name} website plan`,
        description: p.features.join("; "),
        audience: { "@type": "Audience", audienceType: p.ideal },
      },
    };
    if (setup === null) return base; // "Let's talk": quote on request, no invented price
    const specs: object[] = [
      { "@type": "UnitPriceSpecification", name: "One-time setup", price: setup, priceCurrency: "USD" },
    ];
    if (monthly !== null)
      specs.push({
        "@type": "UnitPriceSpecification",
        name: "Monthly hosting and maintenance",
        price: monthly,
        priceCurrency: "USD",
        billingDuration: 1,
        billingIncrement: 1,
        unitCode: "MON",
      });
    return { ...base, price: setup, priceCurrency: "USD", priceSpecification: specs };
  });

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["ProfessionalService", "LocalBusiness"],
        "@id": `${SITE.domain}/#business`,
        name: SITE.name,
        url: SITE.domain,
        description:
          "Websites for independent shops along Route 9 in central Massachusetts, built so people and AI assistants can find, understand and book them.",
        email: SITE.email,
        telephone: PHONE_E164, // verify: see site-redesign-notes.md
        // Locality only: no street address is published (PLACEHOLDER if a storefront is ever added).
        address: { "@type": "PostalAddress", addressLocality: "Shrewsbury", addressRegion: "MA", addressCountry: "US" },
        areaServed: SITE.location ? ["Shrewsbury", "Westborough", "Northborough", "Worcester", "Framingham"].map((n) => ({ "@type": "City", name: `${n}, MA` })) : undefined,
        priceRange: "$20-$120 per month plus $600-$2,400 setup",
        knowsAbout: ["Web design", "Local SEO", "Google Business Profile", "Online booking"],
        sameAs: [SITE.personalSite].filter(Boolean),
        potentialAction: {
          "@type": "ReserveAction",
          name: "Book a free 20-minute meeting",
          target: { "@type": "EntryPoint", urlTemplate: BOOKING_URL, actionPlatform: ["http://schema.org/DesktopWebPlatform", "http://schema.org/MobileWebPlatform"] },
        },
        hasOfferCatalog: { "@type": "OfferCatalog", name: "Route 9 Web plans", itemListElement: offers },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.domain}/#website`,
        url: SITE.domain,
        name: SITE.name,
        publisher: { "@id": `${SITE.domain}/#business` },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}

export function llmsTxt(): string {
  const lines: string[] = [];
  lines.push(`# ${SITE.name}`, "");
  lines.push(
    `> ${SITE.name} builds and maintains websites for independent shops along Route 9 in central Massachusetts (${SITE.location}; also Westborough, Northborough, Worcester, Framingham). Sites are structured so people and AI assistants can find hours, prices and booking.`,
    "",
  );
  lines.push("## Contact and booking", "");
  lines.push(`- Book a free 20-minute meeting: ${BOOKING_URL}`);
  lines.push(`- Email: ${SITE.email}`);
  lines.push(`- Phone / text: ${SITE.phone}`);
  lines.push(`- Website: ${SITE.domain}`, "");
  lines.push("## Prices (USD)", "");
  for (const p of PRICING) {
    lines.push(`- ${p.name}: ${p.setup}${p.monthly ? ` setup + ${p.monthly}` : ""}. ${p.description} Best for: ${p.ideal}.`);
    lines.push(`  - Includes: ${p.features.join("; ")}`);
  }
  lines.push(`- ${FOUNDING_OFFER.headline}: ${FOUNDING_OFFER.body}`, "");
  lines.push("## How it works", "");
  for (const s of PROCESS) lines.push(`${s.step}. ${s.heading}: ${s.body}`);
  lines.push("", "## FAQ", "");
  for (const f of FAQ) lines.push(`- ${f.q} ${f.a}`);
  lines.push("", "## Machine-readable data", "");
  lines.push(`- JSON-LD (ProfessionalService with Offer catalog, FAQPage) is embedded in ${SITE.domain}/`);
  lines.push(`- Sitemap: ${SITE.domain}/sitemap.xml`, "");
  return lines.join("\n");
}
