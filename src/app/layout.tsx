import type { Metadata } from 'next';
import { GeistSans, GeistMono } from 'geist';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';

const geistSans = GeistSans;
const geistMono = GeistMono;

export const metadata: Metadata = {
  title: 'Digital Dharma',
  description: 'AI-driven wisdom from the Yoga Sutras',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="antialiased flex flex-col min-h-screen">
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 h-[var(--header-height)]">
          <div className="container flex h-full max-w-screen-2xl items-center">
            <Link href="/" className="mr-6 flex items-center space-x-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="font-bold sm:inline-block text-xl">
                Digital Dharma
              </span>
            </Link>
            {/* Future Nav items can go here */}
          </div>
        </header>
        <main className="flex-1">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
