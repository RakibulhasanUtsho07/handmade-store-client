import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import "./seller.css";
import "./admin.css";
import "./kaaru-design-system.css";
import "./home-experience.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Kaaru — Objects with origin",
    template: "%s | Kaaru",
  },
  description:
    "A considered marketplace for handmade pieces and the independent makers behind them.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
