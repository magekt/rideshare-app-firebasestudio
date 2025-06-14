
import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Link from 'next/link';
import { Car } from 'lucide-react'; // Changed from Sparkles
import AuthLinks from '@/components/AuthLinks';

const geistSans = GeistSans;

export const metadata: Metadata = {
  title: 'RideShare App', // Changed from Wisdom App
  description: 'Book and manage your rides easily.', // Changed
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable}`}>
      <body className="antialiased flex flex-col min-h-screen bg-background text-foreground">
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 h-[var(--header-height)]">
          <div className="container flex h-full max-w-screen-2xl items-center justify-between px-4 md:px-6">
            <Link href="/" className="flex items-center space-x-2">
              <Car className="h-6 w-6 text-primary" /> {/* Changed Icon */}
              <span className="font-bold sm:inline-block text-lg md:text-xl">
                RideShare App {/* Changed App Name */}
              </span>
            </Link>
            <AuthLinks />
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
