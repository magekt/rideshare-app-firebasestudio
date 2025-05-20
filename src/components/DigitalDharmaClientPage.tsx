"use client";

import { useState, useEffect, FormEvent } from 'react';
import PersonaVisualization from '@/components/PersonaVisualization';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { aiDrivenDialogue, AiDrivenDialogueInput, AiDrivenDialogueOutput } from '@/ai/flows/ai-driven-dialogue';
import { generateVideo, GenerateVideoInput, GenerateVideoOutput } from '@/ai/flows/generate-video-from-text';
import { Mic, Send, Video, PlayCircle, Loader2 } from 'lucide-react';

export default function DigitalDharmaClientPage() {
  const [sessionStarted, setSessionStarted] = useState(false);
  const [query, setQuery] = useState('');
  const [advice, setAdvice] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessingAdvice, setIsProcessingAdvice] = useState(false);
  const [isProcessingVideo, setIsProcessingVideo] = useState(false);
  const [processingActivity, setProcessingActivity] = useState("contemplating");

  const { toast } = useToast();

  // Effect to handle browser-specific API for voice input if needed in future
  useEffect(() => {
    // Placeholder for potential voice input initialization
    // e.g., if (typeof window !== 'undefined' && 'SpeechRecognition' in window) { ... }
  }, []);

  const handleStartSession = () => {
    setSessionStarted(true);
  };

  const handleQuerySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast({ title: 'Empty Query', description: 'Please enter your question for the Guru.', variant: 'destructive' });
      return;
    }

    setIsProcessingAdvice(true);
    setAdvice(null);
    setVideoUrl(null);
    setProcessingActivity("processing your query");

    try {
      const input: AiDrivenDialogueInput = { query };
      const output: AiDrivenDialogueOutput = await aiDrivenDialogue(input);
      setAdvice(output.advice);
      toast({ title: 'Wisdom Received', description: 'The Guru has shared their insight.' });
    } catch (error) {
      console.error('Error getting advice:', error);
      toast({ title: 'Error', description: 'Could not get advice from the Guru. Please try again.', variant: 'destructive' });
      setAdvice('An error occurred while seeking wisdom. Please try again.');
    } finally {
      setIsProcessingAdvice(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!advice) {
      toast({ title: 'No Advice', description: 'There is no advice to generate a video from.', variant: 'destructive' });
      return;
    }

    setIsProcessingVideo(true);
    setVideoUrl(null);
    setProcessingActivity("crafting a visual teaching");

    try {
      const input: GenerateVideoInput = { text: advice };
      const output: GenerateVideoOutput = await generateVideo(input);
      setVideoUrl(output.videoDataUri);
      toast({ title: 'Video Generated', description: 'The Guru\'s teaching is ready to view.' });
    } catch (error) {
      console.error('Error generating video:', error);
      toast({ title: 'Error', description: 'Could not generate video. Please try again.', variant: 'destructive' });
    } finally {
      setIsProcessingVideo(false);
    }
  };

  if (!sessionStarted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-var(--header-height)-4rem)] py-12">
        <Card className="w-full max-w-lg text-center shadow-xl">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Welcome to Digital Dharma</CardTitle>
            <CardDescription className="text-lg text-muted-foreground">
              Seek wisdom and guidance from our AI Guru, rooted in the teachings of the Yoga Sutras.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-8">
              Press the button below to begin your session and engage in a dialogue with the Digital Guru.
            </p>
            <Image
              src="https://placehold.co/400x200/F5F5DC/702963?text=Serene+Path"
              alt="Serene Path"
              width={400}
              height={200}
              className="rounded-md mx-auto mb-8 shadow-md"
              data-ai-hint="yoga meditation"
            />
          </CardContent>
          <CardFooter>
            <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" onClick={handleStartSession}>
              <PlayCircle className="mr-2 h-5 w-5" />
              Start Session
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-8 items-start">
      <PersonaVisualization isProcessing={isProcessingAdvice || isProcessingVideo} currentActivity={processingActivity} />

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Converse with the Guru</CardTitle>
          <CardDescription>Ask your questions and receive guidance.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleQuerySubmit} className="space-y-4">
            <Textarea
              placeholder="Type your question here... (e.g., What is the nature of suffering?)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              rows={4}
              className="text-base"
              disabled={isProcessingAdvice || isProcessingVideo}
            />
            <div className="flex space-x-2">
              <Button type="button" variant="outline" disabled={isProcessingAdvice || isProcessingVideo} onClick={() => toast({ title: 'Voice Input', description: 'Voice input feature coming soon!'})}>
                <Mic className="mr-2 h-4 w-4" /> Voice (Soon)
              </Button>
              <Button type="submit" className="flex-grow" disabled={isProcessingAdvice || isProcessingVideo}>
                {isProcessingAdvice ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Ask the Guru
              </Button>
            </div>
          </form>

          {advice && (
            <div className="mt-6 space-y-4">
              <h3 className="text-xl font-semibold text-primary">Guru's Wisdom:</h3>
              <ScrollArea className="h-40 rounded-md border p-4 bg-secondary/20">
                <p className="whitespace-pre-wrap text-foreground/90">{advice}</p>
              </ScrollArea>
              <Button onClick={handleGenerateVideo} disabled={isProcessingVideo || isProcessingAdvice || !advice}>
                {isProcessingVideo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Video className="mr-2 h-4 w-4" />}
                Generate Video Teaching
              </Button>
            </div>
          )}

          {isProcessingVideo && !videoUrl && (
            <div className="mt-6 flex flex-col items-center space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Generating video...</p>
            </div>
          )}

          {videoUrl && (
            <div className="mt-6 space-y-2">
              <h3 className="text-xl font-semibold text-primary">Visual Teaching:</h3>
              <div className="aspect-video w-full bg-black rounded-md overflow-hidden">
                <video src={videoUrl} controls className="w-full h-full" />
              </div>
              <p className="text-xs text-muted-foreground">Note: Video generation is experimental. The quality and content may vary.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
