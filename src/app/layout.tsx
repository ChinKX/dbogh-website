import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import { Navigation } from "@/shared/Navigation";
import { Footer } from "@/shared/Footer";
import { Providers } from "@/shared/Providers";
import { DuckMode } from "@/shared/duck/DuckMode";
import ui from "@/shared/ui.module.css";
import "./globals.css";

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dbogh.com"),
  title: "Chin Kai Xiang — DBOGH",
  description:
    "Personal site of Chin Kai Xiang (Kai). Software developer who crafts with intent — pixel-perfect interfaces, scalable backends, creative problem solving.",
  openGraph: {
    type: "website",
    url: "/",
    title: "Chin Kai Xiang — DBOGH",
    description:
      "Personal site of Chin Kai Xiang (Kai). Software developer who crafts with intent — pixel-perfect interfaces, scalable backends, creative problem solving.",
  },
  alternates: { canonical: "/" },
};

export const viewport = { themeColor: "#fafaf8" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plex.variable}>
      <body>
        <Providers>
          <div className={ui.wrap}>
            <Navigation />
            {children}
            <Footer />
          </div>
          <DuckMode />
        </Providers>
      </body>
    </html>
  );
}
