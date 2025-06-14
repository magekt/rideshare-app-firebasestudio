
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, MessageSquare, Zap } from 'lucide-react'; // Changed icons
import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center h-full p-4 md:p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
          Digital Dharma: Your Path to Inner Peace
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Discover tranquility and wisdom through AI-driven interpretations of the Yoga Sutras. Embark on a journey of self-discovery and mindful living.
        </p>
      </div>

      <div className="w-full max-w-4xl mb-12">
        <Image
          src="https://placehold.co/800x400.png"
          alt="Abstract representation of digital zen meditation"
          width={800}
          height={400}
          className="rounded-lg shadow-xl border object-cover"
          data-ai-hint="zen meditation abstract"
          priority
        />
      </div>

      <div className="flex flex-col items-center justify-center mb-12">
        <Button asChild size="lg" className="px-10 py-6 text-lg bg-accent hover:bg-accent/90 text-accent-foreground">
          <Link href="/session">Start Session</Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-12 text-center w-full max-w-5xl">
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <Brain className="h-10 w-10 text-primary" />
            </div>
            <CardTitle>AI-Powered Wisdom</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Engage with an AI that offers insights from the Yoga Sutras, tailored to your queries.</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <MessageSquare className="h-10 w-10 text-primary" />
            </div>
            <CardTitle>Voice & Text Interaction</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Communicate naturally with the digital guru through voice or text input for a seamless experience.</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex justify-center mb-2">
              <Zap className="h-10 w-10 text-primary" /> {/* Placeholder for Persona/Video concept */}
            </div>
            <CardTitle>Immersive Learning</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Experience teachings through calming visuals and (soon) generated video content of the digital guru.</CardDescription>
          </CardContent>
        </Card>
      </div>

      <div className="text-center mt-8">
         <p className="text-muted-foreground">
          Ready to explore your inner self?
        </p>
      </div>
    </div>
  );
}
