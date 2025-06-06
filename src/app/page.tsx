
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CarFront, UserPlus } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-var(--header-height)-2rem)] p-4 md:p-8">
      <Card className="w-full max-w-2xl shadow-xl text-center">
        <CardHeader>
          <CardTitle className="text-3xl md:text-4xl font-bold text-primary">
            Welcome to RideShare App
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-2">
            Your simplified solution for getting around.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <Image
              src="https://placehold.co/600x300.png"
              alt="Ride sharing illustration"
              width={600}
              height={300}
              className="rounded-lg shadow-md"
              data-ai-hint="city street cars"
              priority // Added priority for LCP
            />
          </div>
          <p className="text-muted-foreground">
            Whether you need a ride or want to drive, we've got you covered.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/login">
                <CarFront className="mr-2 h-5 w-5" /> Login
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href="/signup">
                <UserPlus className="mr-2 h-5 w-5" /> Sign Up
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
