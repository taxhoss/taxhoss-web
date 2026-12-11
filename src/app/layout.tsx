import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import { SITE_CONFIG } from "@/lib/config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;
const bingVerification = process.env.BING_SITE_VERIFICATION;

const verification: NonNullable<Metadata["verification"]> = {
  ...(googleVerification ? { google: googleVerification } : {}),
  ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `TaxHoss — Tax Transmission Services for AI Agents`,
    template: "%s | TaxHoss",
  },
  description: `Tax transmission infrastructure for AI agents. E-file IRS Form 7004 business tax extensions (Form 1065, 1120-S, 1120) from ChatGPT, Claude, Antigravity, or Cursor for ${SITE_CONFIG.priceDisplay} flat. No account, no API keys. Pre-launch preview pending IRS MeF certification.`,
  keywords: [
    "tax transmission for AI agents",
    "IRS e-file API for AI agents",
    "Form 7004 e-file",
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
    title: `TaxHoss — Tax Transmission Services for AI Agents`,
    description: `${SITE_CONFIG.priceDisplay} flat for Form 1065, 1120-S, and 1120. No account. No API keys. Pre-launch preview pending IRS MeF certification.`,
  },
  twitter: {
    card: "summary_large_image",
    title: `TaxHoss — Tax Transmission Services for AI Agents`,
    description: `${SITE_CONFIG.priceDisplay} flat for Form 1065, 1120-S, and 1120. No account. No API keys.`,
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
        name: "TaxHoss",
        url: SITE_CONFIG.url,
        description:
          "Chatbot-native IRS Form 7004 business tax extension e-file utility (pre-launch pending IRS MeF certification).",
      },
      {
        "@type": "SoftwareApplication",
        name: "TaxHoss.com",
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web, iOS, Android, MCP",
        url: SITE_CONFIG.url,
        description:
          "Zero-account, chatbot-native IRS Form 7004 business tax extension e-file utility via public Remote MCP server (Form 1065, Form 1120-S, Form 1120). Pre-launch preview pending IRS MeF certification.",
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
      className={`${inter.variable} ${instrumentSerif.variable} bg-canvas`}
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
