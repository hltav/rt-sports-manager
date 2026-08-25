import type { Metadata } from 'next';
import { AppProviders } from '../components/providers/AppProviders';

export const metadata: Metadata = {
  title: 'RT Sports Manager - Analise e Gestao de Elite',
  description:
    'Centralize sua banca, acompanhe resultados e identifique padroes com dados claros.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
