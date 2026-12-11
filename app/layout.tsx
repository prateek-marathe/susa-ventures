import type { Metadata, Viewport } from "next";
import { EB_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Susa Ventures — Early-Stage Venture Capital",
  description:
    "Susa Ventures is an early-stage venture capital firm partnering with technical and visionary founders from Day Zero.",
  openGraph: {
    title: "Susa Ventures",
    description:
      "Partnering with technical and visionary founders from Day Zero at Pre-Seed and Seed.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F0F1EC",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ebGaramond.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <body className="bg-[#F0F1EC] text-[#18221F] font-sans antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}