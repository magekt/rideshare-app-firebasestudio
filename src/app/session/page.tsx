
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Send, MessageSquare, Loader2, AlertTriangle } from 'lucide-react';
import Image from 'next/image';
import { getYogaSutraWisdom, type YogaSutraQueryInput } from '@/ai/flows/yoga-sutra-wisdom-flow';
import { useToast } from '@/hooks/use-toast';


export default function SessionPage() {
  const [query, setQuery] = React.useState('');
  const [aiResponse, setAiResponse] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmitQuery = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setAiResponse('');
    setError(null);

    try {
      const result = await getYogaSutraWisdom({ query: query.trim() });
      setAiResponse(result.wisdom);
      setQuery(''); // Clear input after successful submission
    } catch (err) {
      console.error("Error fetching wisdom:", err);
      let errorMessage = "An error occurred while consulting the Guru. Please try again.";
      if (err instanceof Error) {
        if (err.message.includes('API key not valid') || err.message.includes('api_key')) {
          errorMessage = "The Guru is currently unavailable due to a configuration issue. Please notify support.";
        } else if (err.message.toLowerCase().includes('quota')) {
            errorMessage = "The Guru is experiencing high demand and is temporarily unavailable. Please try again later.";
        } else if (err.message.includes('server error') || err.message.includes('internal error')) {
            errorMessage = "The Guru encountered an internal issue. Please try again in a few moments.";
        }
      }
      setError(errorMessage);
      toast({
        title: "Error Consulting Guru",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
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
          <div className="aspect-video bg-muted/50 rounded-lg flex flex-col items-center justify-center border border-dashed border-primary/30 p-4 text-center relative">
            {isLoading ? (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="text-2xl font-semibold text-primary mb-2">The Guru is contemplating...</p>
                <p className="text-sm text-muted-foreground">Please wait for a moment of clarity.</p>
              </>
            ) : (
              <Image
                src="https://placehold.co/600x338.png"
                alt="Digital persona visualization placeholder"
                width={600}
                height={338}
                className="rounded-md object-cover"
                data-ai-hint="matrix code meditation"
                priority
              />
            )}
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
                aria-label="Your question or reflection for the Digital Guru"
              />
            </div>
            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" isLoading={isLoading} disabled={isLoading || !query.trim()}>
              <Send className="mr-2 h-5 w-5" />
              Submit to the Guru
            </Button>
          </form>
          
          {error && !isLoading && (
            <Card className="mt-6 bg-destructive/10 border-destructive/50 text-destructive">
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5" />
                  An Error Occurred
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>{error}</p>
              </CardContent>
            </Card>
          )}

          {aiResponse && !isLoading && !error && (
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

        </CardContent>
      </Card>
    </div>
  );
}

