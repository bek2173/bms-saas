import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/toast";
import QueryProvider from "@/providers/query-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Building OS: Property management platform",
  description:
    "Manage units, residents, maintenance, finance, and inspections for your building. Tenants report issues, management assigns departments, and inspectors file reports.",
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="bg-cream text-ink">
        <QueryProvider>
          <ToastProvider>
            {children}
            {modal}
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
