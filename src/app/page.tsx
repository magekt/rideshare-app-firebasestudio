
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Car, Users, MapPin } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center h-full p-4 md:p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
          Welcome to RideShare App
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your reliable and convenient solution for getting around the city. Request a ride in minutes!
        </p>
      </div>

      <div className="w-full max-w-4xl mb-12">
        <Image
          src="https://placehold.co/800x400.png"
          alt="Stylized image of a city street with cars and people"
          width={800}
          height={400}
          className="rounded-lg shadow-xl border object-cover"
          data-ai-hint="city street cars"
          priority
        />
      </div>

      <div className="flex flex-col items-center justify-center mb-12">
        <Button asChild size="lg" className="px-10 py-6 text-lg bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href="/dashboard">Get Started</Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-12 text-center w-full max-w-5xl">
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <Car className="h-10 w-10 text-primary" />
            </div>
            <CardTitle>Easy Ride Booking</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Specify your destination and get a ride in just a few taps.</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <Users className="h-10 w-10 text-primary" />
            </div>
            <CardTitle>For Riders & Drivers</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Seamless experience for both passengers looking for a ride and drivers offering their services.</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <MapPin className="h-10 w-10 text-primary" />
            </div>
            <CardTitle>Track Your Ride</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Real-time (placeholder) tracking of your driver's location and ETA.</CardDescription>
          </CardContent>
        </Card>
      </div>

      <div className="text-center mt-8">
         <p className="text-muted-foreground">
          Need a ride? Sign up or log in to get started.
        </p>
      </div>
    </div>
  );
}
