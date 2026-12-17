import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://un-peine.vercel.app'),
  title: {
    default: 'Un Peine | Adivina el precio',
    template: '%s | Un Peine',
  },
  description:
  'Juego gratis: adivina el precio de productos reales de Mercadona. Reto diario con ranking y modo infinito. ¿Cuánto sabes de lo que cuesta la compra?',
  keywords: [
    'adivina el precio',
    'precios Mercadona',
    'juego Mercadona',
    'juego de precios',
    'precios supermercado',
    'reto diario',
  ],
  verification: {
    google: 'EKJmfZaVUrRVP7br9z5DKsW7DZgslIvT9FuOn4a5VM0',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Un Peine | Adivina el precio',
    description: 'Adivina el precio de productos de Mercadona. Un reto nuevo cada día, ¿entrarás en el top 10?',
    url: '/',
    siteName: 'Un Peine',
    locale: 'es_ES',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Un Peine | Adivina el precio',
    description: 'Adivina el precio de productos de Mercadona. Un reto nuevo cada día, ¿entrarás en el top 10?',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
