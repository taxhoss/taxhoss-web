import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import { FAQ_ITEMS, SITE_CONFIG } from "@/lib/config";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: `TaxHoss.com — ${SITE_CONFIG.priceDisplay} Chatbot-Native IRS Form 7004 e-File (MCP)`,
  description:
    `E-file IRS Form 7004 business tax extensions (Form 1065, 1120-S, 1120) from ChatGPT, Claude, Antigravity, or Cursor for ${SITE_CONFIG.priceDisplay} flat. Zero account signup, zero API keys, 1-click Apple Pay. Early Access Waitlist — Pending IRS MeF Certification.`,
  keywords: [
    "Form 7004 e-file",
    "cheapest Form 7004 e-file",
    "IRS business tax extension",
    "Form 1065 extension",
    "Form 1120-S extension",
    "Form 1120 extension",
    "Form 7004 MCP server",
    "Form 7004 API",
    "chatbot tax extension",
    "TaxHoss.com",
  ],
  openGraph: {
    type: "website",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: `TaxHoss.com — ${SITE_CONFIG.priceDisplay} Chatbot-Native IRS Form 7004 e-File`,
    description:
      `Zero-account, AI-agent-native IRS Form 7004 e-file utility for Partnerships (1065), S-Corps (1120-S), and C-Corps (1120). Early Access Waitlist — Pending IRS MeF Certification.`,
  },
  twitter: {
    card: "summary_large_image",
    title: `TaxHoss.com — ${SITE_CONFIG.priceDisplay} Chatbot-Native IRS Form 7004 e-File`,
    description:
      "File IRS Form 7004 from your AI assistant in 20 seconds. Zero account, zero API key, 1-click Apple Pay. Join the early access waitlist.",
  },
  alternates: {
    canonical: SITE_CONFIG.url,
  },
  robots: {
    index: true,
    follow: true,
  },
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
        "@type": "SoftwareApplication",
        name: "TaxHoss.com",
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web, iOS, Android, MCP",
        url: SITE_CONFIG.url,
        description:
          "Zero-account, chatbot-native IRS Form 7004 business tax extension e-file utility via public Remote MCP server (Form 1065, Form 1120-S, Form 1120). Currently in Pre-Launch / Waitlist pending IRS MeF certification.",
        offers: {
          "@type": "Offer",
          price: String(SITE_CONFIG.priceUsd),
          priceCurrency: "USD",
          availability: "https://schema.org/PreOrder",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans bg-white text-night antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
