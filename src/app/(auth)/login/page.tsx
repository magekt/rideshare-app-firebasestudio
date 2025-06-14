
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { isFirebaseConfigured, auth } from '@/lib/firebase';
import FirebaseNotConfiguredCard from '@/components/FirebaseNotConfiguredCard';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { LogIn } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// --- START DEVELOPMENT ONLY DUMMY ADMIN ---
const DUMMY_ADMIN_RIDER_EMAIL = 'admin-rider@example.com';
const DUMMY_ADMIN_DRIVER_EMAIL = 'admin-driver@example.com';
const DUMMY_ADMIN_PASSWORD = 'adminpassword';
const DUMMY_ADMIN_STORAGE_KEY = 'simulatedDummyAdminRole';
// --- END DEVELOPMENT ONLY DUMMY ADMIN ---

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [clientMounted, setClientMounted] = React.useState(false);

  React.useEffect(() => {
    setClientMounted(true);
  }, []);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit: SubmitHandler<LoginFormValues> = async (data) => {
    setIsLoading(true);

    // --- START DEVELOPMENT ONLY DUMMY ADMIN ---
    if (clientMounted) { // localStorage is a client-side API
      if (data.email === DUMMY_ADMIN_RIDER_EMAIL && data.password === DUMMY_ADMIN_PASSWORD) {
        localStorage.setItem(DUMMY_ADMIN_STORAGE_KEY, 'rider');
        toast({
          title: 'Dummy Admin Rider Login Successful',
          description: "Welcome, Admin! (Rider View - DEV MODE)",
        });
        router.push('/dashboard');
        setIsLoading(false);
        return;
      }
      if (data.email === DUMMY_ADMIN_DRIVER_EMAIL && data.password === DUMMY_ADMIN_PASSWORD) {
        localStorage.setItem(DUMMY_ADMIN_STORAGE_KEY, 'driver');
        toast({
          title: 'Dummy Admin Driver Login Successful',
          description: "Welcome, Admin! (Driver View - DEV MODE)",
        });
        router.push('/dashboard');
        setIsLoading(false);
        return;
      }
    }
    // --- END DEVELOPMENT ONLY DUMMY ADMIN ---

    if (!clientMounted || !isFirebaseConfigured || !auth) {
      toast({
        title: 'Configuration Error',
        description: 'Firebase is not configured or client not ready. Cannot process login.',
        variant: 'destructive',
      });
      setIsLoading(false);
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({
        title: 'Login Successful',
        description: "Welcome back!",
      });
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      let errorMessage = 'An unexpected error occurred during login. Please try again.';
      if (error.code) {
        switch (error.code) {
          case 'auth/invalid-api-key':
          case 'auth/api-key-not-valid':
          case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
            errorMessage = 'Firebase API Key is not valid. Please check your environment configuration (.env.local) or Firebase project settings.';
            break;
          case 'auth/invalid-credential':
            errorMessage = 'Invalid email or password. Please check your credentials.';
            break;
          case 'auth/user-not-found':
            errorMessage = 'No user found with this email.';
            break;
          case 'auth/wrong-password':
            errorMessage = 'Incorrect password.';
            break;
          case 'auth/network-request-failed':
            errorMessage = 'Network error. Please check your internet connection and try again.';
            break;
        }
      }
      toast({
        title: 'Login Failed',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!clientMounted) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center h-full p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Skeleton className="mx-auto h-10 w-10 rounded-full mb-2" />
            <Skeleton className="h-6 w-3/4 mx-auto mb-1" />
            <Skeleton className="h-4 w-full mx-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-10 w-full" />
          </CardContent>
          <CardFooter className="flex flex-col items-center text-sm">
            <Skeleton className="h-4 w-3/4" />
          </CardFooter>
        </Card>
      </div>
    );
  }

  const allowDummyLogin = DUMMY_ADMIN_RIDER_EMAIL && DUMMY_ADMIN_DRIVER_EMAIL && DUMMY_ADMIN_PASSWORD;

  if (!isFirebaseConfigured && !allowDummyLogin) { 
    return (
      <div className="container mx-auto flex flex-col items-center justify-center h-full p-4">
        <FirebaseNotConfiguredCard featureName="Login" />
      </div>
    );
  }

  return (
    <div className="container mx-auto flex flex-col items-center justify-center h-full p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <LogIn className="mx-auto h-10 w-10 text-primary mb-2" />
          <CardTitle className="text-2xl">Login to RideShare</CardTitle>
          <CardDescription>Enter your credentials to access your account.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" {...field} />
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
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading || (!clientMounted && !allowDummyLogin)}>
                Login
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col items-center text-sm">
          <p>
            Don't have an account?{' '}
            <Button variant="link" asChild className="p-0 h-auto">
              <Link href="/signup">Sign Up</Link>
            </Button>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
