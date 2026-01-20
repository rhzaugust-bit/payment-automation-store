import type { Metadata } from 'next';
import './globals.css';
import { sfPro } from './fonts';

export const metadata: Metadata = {
  title: 'Aurora Academy — Aprenda com conteúdo premium',
  description: 'Loja de cursos educacionais com experiência Apple-grade, Pix integrado e animações nativas.',
  icons: {
    icon: '/favicon.ico'
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${sfPro.variable} antialiased bg-[--slate-50] text-[--slate-900]`}>{children}</body>
    </html>
  );
}
