import type { Metadata } from 'next';
import { GeistSans, GeistMono } from 'geist/font';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Link from 'next/link';
import { Car } from 'lucide-react'; // Using Car icon for a ride-sharing app

const geistSans = GeistSans;
const geistMono = GeistMono;

export const metadata: Metadata = {
  title: 'RideShare App',
  description: 'Simplified ride-sharing application',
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
          <div className="container flex h-full max-w-screen-2xl items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <Car className="h-6 w-6 text-primary" />
              <span className="font-bold sm:inline-block text-xl">
                RideShare App
              </span>
            </Link>
            <nav className="flex items-center space-x-4">
              <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-primary">
                Login
              </Link>
              <Link href="/signup" className="text-sm font-medium text-primary hover:text-primary/80">
                Sign Up
              </Link>
            </nav>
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
