import type { Metadata, Viewport } from "next";
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "IP — Anime, Manga, Podcasts & News OTT",
  description:
    "IP is a volcanic fire-and-water OTT streaming platform for original and licensed anime, manga, podcasts, and news.",
  icons: {
    icon: "/favicon.jpg",
    apple: "/favicon.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#2d090d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${jakarta.variable} ${jetbrainsMono.variable} dark antialiased`}
    >
      <body className="volcanic-haze-bg min-h-screen flex flex-col font-sans text-[#faf5f5] selection:bg-orange-500 selection:text-black pb-16 md:pb-0">
        {children}
      </body>
    </html>
  );
}
