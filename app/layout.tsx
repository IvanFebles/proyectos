import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VaniWorks",
  description: "Project and financial management SaaS"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
