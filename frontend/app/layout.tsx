import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import GradientBackground from "./components/AnimatedBackground";
import { PageTransitionProvider } from "./components/PageTransition";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BubbleApp",
  description: "Soacial Media App",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-screen flex flex-col bg-[#f8f7fc]">
        <GradientBackground />
        <PageTransitionProvider>
          <main className="relative z-10 flex flex-col flex-1 w-full">
            {children}
          </main>
        </PageTransitionProvider>
      </body>
    </html>
  );
}
