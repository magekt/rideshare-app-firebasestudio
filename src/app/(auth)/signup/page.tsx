
'use client';

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";

const signupSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  userType: z.enum(["rider", "driver"], { required_error: "Please select a user type" }),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      userType: "rider",
    },
  });

  if (!isFirebaseConfigured) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-var(--header-height)-2rem)] p-4">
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
              <li>If using Firebase Studio, ensure it's properly linked to an active Firebase project.</li>
              <li>If running locally, verify your <code>.env.local</code> file contains the correct Firebase project credentials (API Key, Auth Domain, Project ID, etc.).</li>
              <li>Restart your development server or refresh the Studio environment after making changes.</li>
            </ul>
          </CardContent>
           <CardFooter>
             <Button onClick={() => router.push('/')} className="w-full">Go to Homepage</Button>
           </CardFooter>
        </Card>
      </div>
    );
  }

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true);
    if (!auth || !db) {
      toast({
        title: "Initialization Error",
        description: "Firebase is not properly initialized. Cannot create account.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || "",
        userType: data.userType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isOnline: data.userType === 'driver' ? false : undefined,
        paymentMethodOnFile: data.userType === 'rider' ? true : undefined, // Default for demo
        paymentMethodDisplay: data.userType === 'rider' ? 'Visa **** **** **** 1234' : undefined, // Default for demo
        payoutAccountOnFile: data.userType === 'driver' ? true : undefined, // Default for demo
        payoutAccountDisplay: data.userType === 'driver' ? 'Bank Account ****5678' : undefined, // Default for demo
      });

      toast({
        title: "Account Created",
        description: "You have successfully signed up!",
      });
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Signup error:", error);
      let description = "An unexpected error occurred. Please try again.";
      if (error.code === 'auth/api-key-not-valid') {
        description = "Firebase API Key is not valid. Please check your Firebase project configuration.";
      } else if (error.code === 'auth/email-already-in-use') {
        description = "This email address is already in use. Please use a different email or login.";
      } else if (error.message) {
        description = error.message;
      }
      toast({
        title: "Signup Failed",
        description: description,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-var(--header-height)-2rem)] p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Sign Up</CardTitle>
          <CardDescription>Create an account to start using RideShare App.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First name</FormLabel>
                      <FormControl>
                        <Input placeholder="Max" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last name</FormLabel>
                      <FormControl>
                        <Input placeholder="Robinson" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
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
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number (Optional)</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+1 234 567 8900" {...field} />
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
              <FormField
                control={form.control}
                name="userType"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Are you a Rider or a Driver?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex space-x-4"
                      >
                        <FormItem className="flex items-center space-x-2">
                          <FormControl>
                            <RadioGroupItem value="rider" id="rider" />
                          </FormControl>
                          <Label htmlFor="rider" className="font-normal">Rider</Label>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <FormControl>
                            <RadioGroupItem value="driver" id="driver" />
                          </FormControl>
                          <Label htmlFor="driver" className="font-normal">Driver</Label>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" isLoading={isLoading} disabled={!isFirebaseConfigured || isLoading}>
                Create account
              </Button>
              <div className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="underline text-primary hover:text-primary/80">
                  Login
                </Link>
              </div>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
