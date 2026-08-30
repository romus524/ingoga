import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ingoga Transactpay | Bitcoin to MoMo",
  description: "A simple route from Bitcoin to Rwandan francs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
