import type { Metadata } from "next";
import { Inter, Rajdhani } from "next/font/google";
import "../../globals.css";
import "./joki.css";
import JokiSessionProvider from "./components/JokiSessionProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-rajdhani",
});

export const metadata: Metadata = {
  title: "McGogoy — Jasa Joki Magic Chess: Go Go Terpercaya",
  description:
    "Jasa joki Magic Chess: Go Go (MCGG) profesional. Rank naik cepat, aman, dan terpercaya. Didukung tim berpengalaman McGogoy.",
  keywords: "joki mcgg, joki magic chess, boost rank mcgg, joki terpercaya, magic chess go go",
  openGraph: {
    title: "McGogoy — Jasa Joki MCGG Profesional",
    description:
      "Boost rank Magic Chess: Go Go Anda bersama tim profesional McGogoy.",
    type: "website",
    url: "https://joki.bangbelidm.com",
    images: [
      {
        url: "/og-joki.png",
        width: 1200,
        height: 630,
        alt: "McGogoy Joki MCGG",
      },
    ],
  },
  icons: {
    icon: "/favicon-mcgg.ico",
  },
};

export default function JokiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${inter.variable} ${rajdhani.variable}`}>
      <body className="joki-body">
        <JokiSessionProvider>
          {children}
        </JokiSessionProvider>
      </body>
    </html>
  );
}
