import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Auto Pampanga: trusted car shops in San Fernando",
    template: "%s | Auto Pampanga",
  },
  description:
    "Find car repair, aircon, tire, detailing and parts shops in San Fernando, Pampanga. Every verified shop has been visited in person.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-zinc-900">
        <header className="border-b border-zinc-200">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-semibold">
              Auto Pampanga
            </Link>
            <span className="text-sm text-zinc-500">San Fernando</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500">
          Shop details are checked in person. Prices are ranges reported by shops.
        </footer>
      </body>
    </html>
  );
}
