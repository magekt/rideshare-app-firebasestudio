"use client";

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface PersonaVisualizationProps {
  isProcessing: boolean;
  currentActivity?: string;
}

export default function PersonaVisualization({ isProcessing, currentActivity = "in serene contemplation" }: PersonaVisualizationProps) {
  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">Digital Guru</CardTitle>
        <CardDescription>Your guide to the Yoga Sutras.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-4">
        <div className="relative w-full aspect-[4/3] max-w-md rounded-lg overflow-hidden bg-secondary/30">
          <Image
            src="https://placehold.co/600x450/C2B280/333333?text=Persona"
            alt="Digital Persona Visualization"
            layout="fill"
            objectFit="cover"
            data-ai-hint="abstract meditation"
          />
           {isProcessing && (
            <div className="absolute inset-0 bg-background/70 flex flex-col items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground italic h-10 flex items-center justify-center text-center">
          {isProcessing ? `The Guru is ${currentActivity}...` : "The Guru awaits your query."}
        </p>
        <div className="p-2 text-xs text-muted-foreground border rounded-md">
          Note: A 3D persona with 'Matrix-style' numeric glyphs performing calming activities will be displayed here. Libraries like THREE.js can be used for implementation.
        </div>
      </CardContent>
    </Card>
  );
}
