import type { Metadata } from 'next';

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
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
