import type { Metadata, Viewport } from "next";
import { Inter, Bangers, Orbitron, Cinzel, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bangers = Bangers({ variable: "--font-bangers", subsets: ["latin"], weight: "400" });
const orbitron = Orbitron({ variable: "--font-orbitron", subsets: ["latin"], weight: ["600", "800"] });
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["600", "800"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["600", "700"] });

export const metadata: Metadata = {
  title: "GrindQuest: System Design & SWE, gamified",
  description: "Level up in system design and software engineering with streaks, quests, boss fights and themed worlds.",
  applicationName: "GrindQuest",
  appleWebApp: { capable: true, title: "GrindQuest", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#120c18",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${bangers.variable} ${orbitron.variable} ${cinzel.variable} ${grotesk.variable} antialiased`}
    >
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
