import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BottomNav } from "@/components/layout/BottomNav";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SpaceShare: book a desk, office or meeting room near you",
  description:
    "Book hot desks, private offices and meeting rooms by the hour or day, confirmed instantly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en-GB" className={figtree.variable}>
      <body className="font-sans antialiased">
        <Providers>
          <SiteHeader />
          {/* Bottom padding keeps content clear of the mobile tab bar. */}
          <main className="min-h-[calc(100vh-4rem)] pb-20 md:pb-0">{children}</main>
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
