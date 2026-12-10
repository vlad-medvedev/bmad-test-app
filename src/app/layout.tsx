import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.scss";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "bmad-test-app — лаборатория стека",
    template: "%s · bmad-test-app",
  },
  description:
    "Тестовый стенд: Next.js + TypeScript, SCSS-модули, MobX, TanStack Query, Vitest и React Testing Library.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <Providers>
          <SiteHeader />
          <main className="container">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
