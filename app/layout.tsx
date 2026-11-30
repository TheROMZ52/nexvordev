import type { Metadata, Viewport } from "next";
import { Inter, Vazirmatn } from "next/font/google";
import "./globals.css";
import "./home.css";
import SupportLauncher from "@/components/support-launcher";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazirmatn",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = "https://nexvordev.ir";
const socialImage = `${siteUrl}/nexvordev-og.jpg?v=1`;

export const metadata: Metadata = {
  title: {
    default: "خدمات تخصصی ماینکرفت و سرور بازی | NexvorDEV",
    template: "%s | NexvorDEV",
  },
  description: "NexvorDEV؛ راه‌اندازی و کانفیگ سرور ماینکرفت، پلاگین و بات اختصاصی، طراحی وب‌سایت و زیرساخت سرور؛ با هزینه‌ی روشن قبل از شروع.",
  applicationName: "NexvorDEV",
  keywords: ["راه‌اندازی سرور ماینکرفت", "کانفیگ سرور ماینکرفت", "ساخت پلاگین ماینکرفت", "پلاگین اختصاصی", "ساخت بات تلگرام", "طراحی سایت سرور ماینکرفت", "هاست و زیرساخت سرور بازی", "NexvorDEV", "Minecraft server setup", "Minecraft plugin development"],
  alternates: { canonical: "/" },
  verification: { google: "LVRc98jd-dbb5DyF77arcvzGDLlp46q1fneg0IX3ZFc" },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  metadataBase: new URL(siteUrl),
  openGraph: {
    title: "خدمات تخصصی ماینکرفت و سرور بازی | NexvorDEV",
    description: "راه‌اندازی سرور، پلاگین و بات اختصاصی، طراحی وب‌سایت و زیرساخت.",
    siteName: "NexvorDEV",
    locale: "fa_IR",
    type: "website",
    url: siteUrl,
    images: [
      {
        url: socialImage,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "NexvorDEV — Development • Web • Minecraft",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "خدمات تخصصی ماینکرفت و سرور بازی | NexvorDEV",
    description: "راه‌اندازی سرور، پلاگین و بات اختصاصی، طراحی وب‌سایت و زیرساخت.",
    images: [{ url: socialImage, width: 1200, height: 630 }],
  },
};

export const viewport: Viewport = { themeColor: "#080d22", colorScheme: "dark" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <head>
      </head>
      <body className={`${vazirmatn.variable} ${inter.variable}`}>
        {children}
        <SupportLauncher />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${siteUrl}/#organization`,
                  name: "NexvorDEV",
                  url: siteUrl,
                  logo: `${siteUrl}/nexvordev-logo.png`,
                  description: "توسعه پلاگین اختصاصی، راه‌اندازی، کانفیگ و بهینه‌سازی سرورهای ماینکرفت و بازی، ساخت بات و طراحی وب‌سایت.",
                  sameAs: ["https://t.me/TheROMZDEV", "https://t.me/NexvorDeveloper", "https://t.me/NexvorDeveloper_Gap", "https://t.me/nexvordevbot"],
                  contactPoint: { "@type": "ContactPoint", contactType: "sales and support", url: "https://t.me/TheROMZDEV", availableLanguage: ["fa"] },
                },
                {
                  "@type": "WebSite",
                  "@id": `${siteUrl}/#website`,
                  url: siteUrl,
                  name: "NexvorDEV",
                  inLanguage: "fa-IR",
                  publisher: { "@id": `${siteUrl}/#organization` },
                },
                {
                  "@type": "ProfessionalService",
                  "@id": `${siteUrl}/#service`,
                  name: "NexvorDEV",
                  url: siteUrl,
                  image: `${siteUrl}/nexvordev-og.jpg`,
                  areaServed: { "@type": "Country", name: "Iran" },
                  availableLanguage: "fa",
                  parentOrganization: { "@id": `${siteUrl}/#organization` },
                  hasOfferCatalog: {
                    "@type": "OfferCatalog",
                    name: "خدمات NexvorDEV",
                    itemListElement: [
                      "راه‌اندازی و کانفیگ سرور ماینکرفت",
                      "ساخت پلاگین اختصاصی ماینکرفت",
                      "ساخت بات تلگرام و روبیکا",
                      "طراحی وب‌سایت و پنل کاربری",
                      "ساب‌دامین و زیرساخت سرور",
                    ].map(name => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
                  },
                },
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
