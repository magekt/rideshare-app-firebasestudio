
'use client';

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { signInWithEmailAndPassword } from "firebase/auth";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { auth, isFirebaseConfigured, firebaseConfigValues } from "@/lib/firebase";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  if (!isFirebaseConfigured) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-var(--header-height)-2rem)] p-4">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <CardTitle className="text-2xl text-destructive">Firebase Not Configured</CardTitle>
            <CardDescription>
               The application cannot connect to Firebase. This might be because the Firebase Studio environment is not linked to a Firebase project, or environment variables (e.g., in <code>.env.local</code>) are missing or incorrect.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Please ensure your Firebase project credentials (API Key, Auth Domain, Project ID) are correctly set up.
              If using Firebase Studio, ensure it's properly linked to a Firebase project.
              If running locally, check your <code>.env.local</code> file.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              After configuring, you might need to restart your development server or refresh the Studio environment.
            </p>
            {/* <details className="mt-4 text-xs text-left bg-muted p-2 rounded">
              <summary>Current Configuration (for debugging)</summary>
              <pre className="overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(firebaseConfigValues, null, 2)}
              </pre>
            </details> */}
          </CardContent>
           <CardFooter>
             <Button onClick={() => router.push('/')} className="w-full">Go to Homepage</Button>
           </CardFooter>
        </Card>
      </div>
    );
  }

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    if (!auth) {
      toast({
        title: "Initialization Error",
        description: "Firebase is not properly initialized. Cannot login.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({
        title: "Login Successful",
        description: "Welcome back!",
      });
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Login error:", error);
      let description = "Invalid email or password. Please try again.";
      if (error.code === 'auth/api-key-not-valid') {
        description = "Firebase API Key is not valid. Please check your Firebase project configuration.";
      } else if (error.message) {
        description = error.message;
      }
      toast({
        title: "Login Failed",
        description: description,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-var(--header-height)-2rem)] p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>Enter your email below to login to your account.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="grid gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="m@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" isLoading={isLoading} disabled={!isFirebaseConfigured || isLoading}>
                Sign in
              </Button>
              <div className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="underline text-primary hover:text-primary/80">
                  Sign up
                </Link>
              </div>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
