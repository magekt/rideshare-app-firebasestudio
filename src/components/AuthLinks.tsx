
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase'; 
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';


export default function AuthLinks() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setUser(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]); 

  const handleLogout = async () => {
    if (!auth) {
       toast({ title: "Logout Error", description: "Firebase auth service is not available.", variant: "destructive" });
      return;
    }
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      toast({ title: "Logout Failed", description: "An error occurred during logout. Please try again.", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center space-x-4">
        <Skeleton className="h-9 w-20 rounded-md" /> 
        <Skeleton className="h-9 w-20 rounded-md" />
      </div>
    );
  }

  if (user) {
    return (
      <nav className="flex items-center space-x-2 sm:space-x-4">
        <Button variant="ghost" asChild size="sm">
          <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary">
            Dashboard
          </Link>
        </Button>
        <Button onClick={handleLogout} variant="outline" size="sm">
          Logout
        </Button>
      </nav>
    );
  }

  return (
    <nav className="flex items-center space-x-2 sm:space-x-4">
      <Button variant="ghost" asChild size="sm">
        <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-primary">
          Login
        </Link>
      </Button>
      <Button variant="default" asChild size="sm">
        <Link href="/signup" className="text-sm font-medium">
          Sign Up
        </Link>
      </Button>
    </nav>
  );
}

