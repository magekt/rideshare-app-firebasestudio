
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function AuthLinks() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Optionally show a toast message for logout failure
    }
  };

  if (loading) {
    return (
      <div className="flex items-center space-x-4">
        <Skeleton className="h-6 w-16 rounded-md" />
        <Skeleton className="h-6 w-16 rounded-md" />
      </div>
    );
  }

  if (user) {
    return (
      <nav className="flex items-center space-x-4">
        <Button variant="ghost" asChild>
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
    <nav className="flex items-center space-x-4">
      <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-primary">
        Login
      </Link>
      <Link href="/signup" className="text-sm font-medium text-primary hover:text-primary/80">
        Sign Up
      </Link>
    </nav>
  );
}
