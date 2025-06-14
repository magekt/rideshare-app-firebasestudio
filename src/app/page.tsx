
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, PlayCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-var(--header-height)-2rem)] p-4 md:p-8">
      <Card className="w-full max-w-2xl shadow-xl text-center border-primary/20">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Zap className="h-16 w-16 text-primary animate-pulse" />
          </div>
          <CardTitle className="text-3xl md:text-4xl font-bold text-primary">
            Welcome to Digital Dharma
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-2">
            Unlock ancient wisdom with an AI digital guru, guiding you through the teachings of the Yoga Sutras.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="flex justify-center">
            <Image
              src="https://placehold.co/600x300.png"
              alt="Digital persona visualization"
              width={600}
              height={300}
              className="rounded-lg shadow-md border"
              data-ai-hint="digital meditation matrix"
              priority
            />
          </div>
          <p className="text-muted-foreground px-4">
            Engage in insightful dialogue, receive personalized guidance, and explore the depths of yogic philosophy in a serene, immersive environment.
          </p>
          <div className="flex flex-col items-center justify-center gap-4">
            <Button asChild size="lg" className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300 ease-in-out transform hover:scale-105">
              <Link href="/session"> {/* This will eventually lead to the session page */}
                <PlayCircle className="mr-2 h-5 w-5" /> Start Session
              </Link>
            </Button>
            <p className="text-xs text-muted-foreground">
              Begin your journey towards mindfulness and tranquility.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
