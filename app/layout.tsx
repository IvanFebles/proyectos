import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VaniWorks",
  description: "SaaS for project, invoice and provision management"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
