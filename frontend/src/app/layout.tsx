import { Noto_Nastaliq_Urdu, Playfair_Display, Imbue, Instrument_Sans, Hedvig_Letters_Serif } from "next/font/google";

const urduFont = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: "400", variable: "--font-urdu" });
// const playfair = Playfair_Display({ subsets: ["latin"], weight: "600", variable: "--font-playfair" });
const imbue = Imbue({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-imbue" });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-instrument-sans" });
const hedvigSerif = Hedvig_Letters_Serif({ subsets: ["latin"], weight: "400", variable: "--font-hedvig-serif" });
import type { Metadata } from "next";
import "./globals.css";
import { ReduxProvider } from "@/lib/redux/Provider";


export const metadata: Metadata = {
  title: "LegalAssist",
  description: "Justice made simple",
  icons: {
    icon: "/logo_white.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${urduFont.variable} ${imbue.variable} ${instrumentSans.variable} ${hedvigSerif.variable}`}>
      <body
      >
        <ReduxProvider>
            {children}
        </ReduxProvider>
      </body>
    </html>
  );
}
