import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { Toaster } from "@/components/ui/sonner";
import { FirebaseAnalytics } from "@/components/firebase-analytics";
import Link from "next/link";
import { LayoutDashboard, Users, Database } from "lucide-react";

export const metadata: Metadata = {
  title: "FakeHR | Professional HR Simulation",
  description: "A premium HR management demo for the HALO ecosystem.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center gap-6 md:gap-10">
                <Link href="/" className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">
                    F
                  </div>
                  <span className="inline-block font-bold tracking-tight text-xl">
                    Fake<span className="text-blue-500">HR</span>
                  </span>
                </Link>
                <nav className="hidden md:flex gap-6">
                  <Link
                    href="/"
                    className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    href="/employees"
                    className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Users className="h-4 w-4" />
                    Employees
                  </Link>
                </nav>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href="/docs"
                  className="text-xs font-mono text-muted-foreground hover:text-foreground underline underline-offset-4"
                >
                  API Docs
                </Link>
                <div className="h-8 w-8 rounded-full border border-border/50 bg-muted/50 overflow-hidden" />
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-border/40 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
            <p className="text-xs text-muted-foreground">
              &copy; 2026 FakeHR — Powered by{" "}
              <span className="text-blue-500 font-semibold">HALO</span>
            </p>
          </div>
        </footer>
        <Toaster position="top-right" richColors />
        <FirebaseAnalytics />
      </body>
    </html>
  );
}
