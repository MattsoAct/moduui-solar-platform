import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "../styles/root-energy-theme.css";
import "../styles/accessibility.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/contexts/AuthContext";
import { AccessibilityProvider, AccessibilityMenu } from "@/components/ui/AccessibilityComponents";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "모두의 태양광 - 시민참여형 재생에너지 투자 플랫폼",
  description: "개인 투자자와 태양광 발전 사업을 연결하여 안정적인 재생에너지 투자가 가능한 협동조합 기반 플랫폼입니다.",
  keywords: "태양광, 재생에너지, 투자, 협동조합, 시민참여, 접근성, WCAG",
  authors: [{ name: "모두의 태양광" }],
  viewport: "width=device-width, initial-scale=1",
  other: {
    'color-scheme': 'light dark',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="scroll-smooth">
      <head>
        <meta name="theme-color" content="#00B4D8" />
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <AccessibilityProvider>
          <AuthProvider>
            <Header />
            <main id="main-content" role="main" tabIndex={-1}>
              {children}
            </main>
            <Footer />
            <AccessibilityMenu />
          </AuthProvider>
        </AccessibilityProvider>
      </body>
    </html>
  );
}
