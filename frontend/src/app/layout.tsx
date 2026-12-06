import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { Suspense } from "react";
import Navbar, { NavbarShell } from "@/components/Navbar";
import Background from "@/components/Background";
import Footer from "@/components/Footer";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});
const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
});

export const metadata: Metadata = {
  title: {
    default: "EventPlanner | AI-powered event planning",
    template: "%s | EventPlanner",
  },
  description:
    "Plan weddings, birthdays and corporate events in one place. Track your budget and get AI-ranked vendor recommendations across Sri Lanka.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Background />
        <AuthProvider>
          <Suspense fallback={<NavbarShell />}>
            <Navbar />
          </Suspense>
          <div className="flex-1">{children}</div>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}