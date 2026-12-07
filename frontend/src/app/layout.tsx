import type { Metadata } from 'next';
import ModeBanner from '@/components/ModeBanner';
import Navbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Campus Connect — Community Discussion Forum with Real-Time Chat',
  description: 'Discuss topics, share study resources, and chat live with Campus Connect.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Navbar />
        <ModeBanner />
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}