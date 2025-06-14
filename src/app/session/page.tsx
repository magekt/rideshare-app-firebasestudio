
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { getYogaSutraWisdom, type YogaSutraWisdomInput, type YogaSutraWisdomOutput } from '@/ai/flows/yoga-sutra-wisdom-flow';
import { Lightbulb, MessageCircle } from 'lucide-react'; // Changed Icon
import { Skeleton } from '@/components/ui/skeleton';

export default function SessionPage() {
  const [userInput, setUserInput] = React.useState('');
  const [aiResponse, setAiResponse] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!userInput.trim()) {
      toast({
        title: 'Empty Query',
        description: 'Please enter your question or reflection.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setAiResponse(null); // Clear previous response

    try {
      const input: YogaSutraWisdomInput = { query: userInput };
      const output: YogaSutraWisdomOutput = await getYogaSutraWisdom(input);
      setAiResponse(output.wisdom);
    } catch (error) {
      console.error('Error getting wisdom:', error);
      toast({
        title: 'Error',
        description: 'Failed to get wisdom. Please try again.',
        variant: 'destructive',
      });
      setAiResponse('Sorry, I encountered an issue. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex flex-col items-center justify-start h-full p-4 md:p-8">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <Lightbulb className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">Your Session with Digital Dharma</CardTitle>
          <CardDescription className="text-lg text-muted-foreground pt-2">
            Share your thoughts, questions, or reflections, and receive guidance inspired by the Yoga Sutras.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="userInput" className="text-sm font-medium text-foreground flex items-center">
              <MessageCircle className="mr-2 h-5 w-5 text-primary" />
              What's on your mind?
            </label>
            <Textarea
              id="userInput"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="E.g., How can I find more peace in my daily life?"
              rows={4}
              className="resize-none text-base"
              disabled={isLoading}
            />
          </div>
          <Button onClick={handleSubmit} className="w-full text-lg py-6 bg-accent hover:bg-accent/90 text-accent-foreground" isLoading={isLoading}>
            Seek Wisdom
          </Button>
        </CardContent>
        {isLoading && (
          <CardFooter className="mt-6">
            <div className="w-full space-y-3 p-4 border rounded-md bg-muted/50">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-5 w-5/6" />
            </div>
          </CardFooter>
        )}
        {aiResponse && !isLoading && (
          <CardFooter className="mt-6">
            <div className="w-full p-6 border rounded-md bg-primary/10 shadow">
              <h3 className="text-lg font-semibold text-primary mb-2 flex items-center">
                <Lightbulb className="mr-2 h-5 w-5" />
                Wisdom for You:
              </h3>
              <p className="text-foreground whitespace-pre-wrap">{aiResponse}</p>
            </div>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
