
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function FirebaseNotConfiguredCard({ featureName = "Authentication" }: { featureName?: string }) {
  return (
    <Card className="w-full max-w-md border-destructive bg-destructive/10">
      <CardHeader>
        <CardTitle className="flex items-center text-destructive">
          <AlertTriangle className="mr-2 h-5 w-5" />
          Firebase Not Configured
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-destructive/90">
          {featureName} features are currently unavailable because Firebase is not properly configured.
          Please ensure your Firebase environment variables (e.g., `NEXT_PUBLIC_FIREBASE_API_KEY`, etc.) are correctly set up, or that your project is properly linked to a Firebase project in your development environment.
        </CardDescription>
        <CardDescription className="mt-2 text-xs text-destructive/70">
          If you are an administrator, please check the Firebase console and your project's environment configuration.
        </CardDescription>
      </CardContent>
    </Card>
  );
}

