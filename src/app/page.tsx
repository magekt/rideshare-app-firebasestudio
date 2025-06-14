
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Users, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center h-full p-4 md:p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
          Welcome to RideShare
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your fast, reliable, and affordable way to get around the city. Join thousands of riders and drivers today!
        </p>
      </div>

      <div className="w-full max-w-4xl mb-12">
        <Image
          src="https://placehold.co/800x400.png"
          alt="City map with cars"
          width={800}
          height={400}
          className="rounded-lg shadow-xl border object-cover"
          data-ai-hint="city map transportation"
          priority
        />
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-12 text-center w-full max-w-5xl">
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <MapPin className="h-10 w-10 text-accent" />
            </div>
            <CardTitle>Convenient Rides</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Book a ride in minutes and get to your destination hassle-free.</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <Users className="h-10 w-10 text-accent" />
            </div>
            <CardTitle>Join Our Drivers</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Earn money on your schedule. Be your own boss.</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <ShieldCheck className="h-10 w-10 text-accent" />
            </div>
            <CardTitle>Safe & Secure</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Your safety is our priority. All rides are tracked and monitored.</CardDescription>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href="/login">Login</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
          <Link href="/signup">Sign Up</Link>
        </Button>
      </div>
    </div>
  );
}
