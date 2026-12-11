import type { Metadata } from "next";
import { Geist, JetBrains_Mono, Newsreader } from "next/font/google";
import { SITE_CONFIG } from "@/lib/config";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;
const bingVerification = process.env.BING_SITE_VERIFICATION;

const verification: NonNullable<Metadata["verification"]> = {
  ...(googleVerification ? { google: googleVerification } : {}),
  ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `TaxHoss — Tax Transmission Hub for AI Agents`,
    template: "%s | TaxHoss",
  },
  description: `Tax Transmission Hub for AI Agents. IRS MeF tax validation, hosted browser filing handoff, and REST/MCP transmission infrastructure starting with Form 7004. Pre-launch pending IRS MeF certification.`,
  keywords: [
    "Form 7004 e-file",
    "IRS MeF API for AI agents",
    "cheapest Form 7004 e-file",
    "IRS business tax extension",
    "Form 1065 extension",
    "Form 1120-S extension",
    "Form 1120 extension",
    "Form 7004 codes 09 12 25",
    "IRS Name Control rules",
    "Form 7004 vs Form 4868",
    "Form 7004 MCP server",
    "TaxHoss.com",
  ],
  openGraph: {
    type: "website",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: `TaxHoss — Tax Transmission Hub for AI Agents`,
    description: `Tax Transmission Hub for AI Agents. Free live Form 7004 validation & sandbox API, ${SITE_CONFIG.priceDisplay} flat hosted filings, and REST/MCP transmission specs.`,
  },
  twitter: {
    card: "summary_large_image",
    title: `TaxHoss — Tax Transmission Hub for AI Agents`,
    description: `Tax Transmission Hub for AI Agents. Free live Form 7004 validation & sandbox API, ${SITE_CONFIG.priceDisplay} flat hosted filings, and REST/MCP specs.`,
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(Object.keys(verification).length > 0 ? { verification } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_CONFIG.url}/#organization`,
        name: "TaxHoss",
        alternateName: "TaxHoss.com",
        url: SITE_CONFIG.url,
        description:
          "Tax Transmission Hub for AI Agents — IRS MeF tax validation and transmission infrastructure for AI agents, accounting platforms, and self-file businesses (pre-launch pending IRS MeF certification).",
        sameAs: [
          SITE_CONFIG.githubOrgUrl,
          SITE_CONFIG.validatorRepo,
          SITE_CONFIG.githubRepo,
          SITE_CONFIG.npmValidatorUrl,
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_CONFIG.url}/#website`,
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.url,
        publisher: { "@id": `${SITE_CONFIG.url}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_CONFIG.url}/#application`,
        name: "TaxHoss.com",
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web, REST API, MCP",
        url: SITE_CONFIG.url,
        publisher: { "@id": `${SITE_CONFIG.url}/#organization` },
        description:
          "IRS MeF Form 7004 business tax extension validation, hosted browser filing handoff, and Streamable HTTP MCP / REST API server for AI agents and platforms (Form 1065, Form 1120-S, Form 1120). Live free validator, MCP server & sandbox active; production transmission pending IRS MeF certification.",
        offers: {
          "@type": "Offer",
          price: String(SITE_CONFIG.priceUsd),
          priceCurrency: "USD",
          availability: "https://schema.org/PreOrder",
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${geist.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-canvas font-sans text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
