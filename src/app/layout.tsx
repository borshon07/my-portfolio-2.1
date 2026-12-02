import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Manrope, Geist_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CustomCursor from "@/components/ui/CustomCursor";
import "./globals.css";
import Preloader from "@/components/ui/Preloader";
import CinemaOpen from "@/components/ui/CinemaOpen";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    var theme = stored === "light" || stored === "dark" ? stored : "dark";
    document.documentElement.classList.toggle("dark", theme === "dark");
  } catch (e) {
    document.documentElement.classList.add("dark");
  }
})();
`;

export const metadata: Metadata = {
  title: "Borshon Roy — MERN-Stack Web Developer",
  description:
    "Portfolio of Borshon Roy, a MERN-Stack web developer building modern, scalable web applications with React, Next.js, Node.js and MongoDB.",
  keywords: [
    "Borshon Roy",
    "MERN-Stack Developer",
    "React",
    "Next.js",
    "Node.js",
    "TypeScript",
    "MongoDB",
    "Portfolio",
  ],
  authors: [{ name: "Borshon Roy" }],
  creator: "Borshon Roy",
  verification: {
    google: '<meta name="google-site-verification" content="MXwFHBqlSkrVNiSdDFRLBZzQpIbVB-Mg_yjozEmpKJw" />', 
  },
  openGraph: {
    title: "Borshon Roy — MERN-Stack Web Developer",
    description:
      "MERN-Stack web developer building modern, scalable web applications.",
    type: "website",
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#141414",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${geistMono.variable} ${dmSerif.variable} scroll-smooth dark`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-canvas text-fg antialiased selection:bg-accent selection:text-on-accent flex flex-col">
        <Preloader />
        <CinemaOpen />
        <CustomCursor />
        {/* <TownLayer /> */}
        <Navbar />
        <div className="relative z-10 flex-1 w-full flex flex-col">
          {children}
        </div>
        <div className="relative z-10 town-veil">
          <Footer />
        </div>
      </body>
    </html>
  );
}