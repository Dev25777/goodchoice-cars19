import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Manrope } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/config/site";
import { getSettings } from "@/lib/data/content";
import { I18nProvider } from "@/i18n/provider";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", weight: ["300", "400", "500", "600", "700"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-cormorant", display: "swap", weight: ["400", "500"], style: ["normal", "italic"] });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.seo.defaultTitle, template: "%s · Good Choice Cars, Belagavi" },
    description: s.seo.defaultDescription,
    applicationName: "Good Choice Cars",
    keywords: ["used cars in Belagavi", "second hand cars in Belgaum", "pre-owned cars Belagavi", "used car dealer Belagavi", "sell my car Belagavi", "used SUVs Belagavi", "automatic cars Belagavi"],
    alternates: { canonical: "/" },
    openGraph: { type: "website", siteName: "Good Choice Cars", locale: "en_IN", images: [{ url: "/images/hero.webp", width: 1600, height: 900 }] },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false },
    ...(s.seo.gscVerification ? { verification: { google: s.seo.gscVerification } } : {}),
  };
}

export const viewport: Viewport = {
  themeColor: "#08090B",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const ga = s.seo.gaMeasurementId;
  return (
    <html lang="en-IN" className={`${manrope.variable} ${inter.variable} ${cormorant.variable}`}>
      <body>
        <I18nProvider>{children}</I18nProvider>
        {ga && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false});`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
