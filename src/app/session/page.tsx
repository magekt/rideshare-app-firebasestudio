
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Send, MessageSquare, Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function SessionPage() {
  const [query, setQuery] = React.useState('');
  const [aiResponse, setAiResponse] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmitQuery = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setAiResponse('');

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Placeholder response
    setAiResponse(`The ancient texts offer this wisdom regarding "${query}": True understanding comes from within, through dedicated practice and reflection. The path is long, but each step brings clarity.`);
    setIsLoading(false);
    setQuery(''); // Clear input after submission
  };

  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-var(--header-height)-2rem)] p-4 md:p-8">
      <Card className="w-full max-w-3xl shadow-xl border-primary/20">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl md:text-4xl font-bold text-primary">
            Dialogue with the Digital Guru
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-2">
            Pose your questions or share your reflections. Seek wisdom from the Yoga Sutras.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="aspect-video bg-muted/50 rounded-lg flex items-center justify-center border border-dashed border-primary/30">
            {/* Placeholder for 3D Persona Visualization */}
            <Image
              src="https://placehold.co/600x338.png"
              alt="Digital persona visualization placeholder"
              width={600}
              height={338}
              className="rounded-md object-cover"
              data-ai-hint="matrix code meditation"
              priority
            />
          </div>

          <form onSubmit={handleSubmitQuery} className="space-y-4">
            <div>
              <Textarea
                placeholder="Type your question or reflection here..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                rows={4}
                className="border-primary/50 focus:border-primary focus:ring-primary/50"
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" isLoading={isLoading} disabled={isLoading}>
              <Send className="mr-2 h-5 w-5" />
              Submit to the Guru
            </Button>
          </form>

          {aiResponse && !isLoading && (
            <Card className="mt-6 bg-muted/30 border-primary/20">
              <CardHeader>
                <CardTitle className="text-xl flex items-center text-primary">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Guru's Response
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{aiResponse}</p>
              </CardContent>
            </Card>
          )}

          {isLoading && (
            <div className="mt-6 flex flex-col items-center justify-center text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
              <p>The Guru is contemplating...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
