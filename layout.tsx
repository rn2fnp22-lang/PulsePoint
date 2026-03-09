import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Athena-style EMR | Clinical & Practice Management",
  description: "Electronic health records and practice management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
