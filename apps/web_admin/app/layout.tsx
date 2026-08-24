import type { Metadata } from "next";

import { AppProviders } from "../components/providers/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "RT Sports Manager Admin",
  description: "Painel administrativo do RT Sports Manager.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
