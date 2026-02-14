import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'HoYo — CHghosts',
  description: 'Améliorez vos personnages sur les jeux Hoyoverse',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
