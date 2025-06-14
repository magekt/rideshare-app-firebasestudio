
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Info } from 'lucide-react';

export default function SessionPage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center h-full p-4 md:p-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <Info className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">Page Information</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-lg text-muted-foreground text-center pt-2">
            This page is not currently in use for the RideShare App.
            Please navigate using the header or homepage links.
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
