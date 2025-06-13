
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface FirebaseNotConfiguredCardProps {
  onGoHome?: () => void;
}

export default function FirebaseNotConfiguredCard({ onGoHome }: FirebaseNotConfiguredCardProps) {
  return (
    <Card className="w-full max-w-lg text-center">
      <CardHeader>
        <CardTitle className="text-2xl text-destructive">Firebase Not Configured</CardTitle>
        <CardDescription>
          The application cannot connect to Firebase. This usually means the Firebase Studio environment is not linked to a Firebase project, or essential environment variables (e.g., <code>NEXT_PUBLIC_FIREBASE_API_KEY</code> in <code>.env.local</code>) are missing or incorrect.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          To resolve this:
        </p>
        <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2 text-sm text-left">
          <li>If using Firebase Studio, ensure it&apos;s properly linked to an active Firebase project.</li>
          <li>If running locally, verify your <code>.env.local</code> file contains the correct Firebase project credentials (API Key, Auth Domain, Project ID, etc.).</li>
          <li>Restart your development server or refresh the Studio environment after making changes.</li>
        </ul>
      </CardContent>
      {onGoHome && (
        <CardFooter>
          <Button onClick={onGoHome} className="w-full">Go to Homepage</Button>
        </CardFooter>
      )}
    </Card>
  );
}
