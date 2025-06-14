
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { usePathname } from 'next/navigation';
import { UserCircle, LogOut, AlertTriangle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { isFirebaseConfigured, auth } from '@/lib/firebase';
import type { User as FirebaseUserType } from 'firebase/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  DUMMY_ADMIN_STORAGE_KEY,
  DUMMY_ADMIN_RIDER_EMAIL,
  DUMMY_ADMIN_DRIVER_EMAIL
} from '@/lib/dev-constants';

interface DisplayUser {
  displayName: string | null;
  email: string | null;
  photoURL?: string | null;
}

export default function AuthLinks() {
  const pathname = usePathname();
  const [firebaseUser, setFirebaseUser] = React.useState<FirebaseUserType | null>(null);
  const [simulatedUser, setSimulatedUser] = React.useState<DisplayUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = React.useState(true);
  const [clientMounted, setClientMounted] = React.useState(false);

  React.useEffect(() => {
    setClientMounted(true);
  }, []);

  React.useEffect(() => {
    if (!clientMounted) return;

    setIsLoadingAuth(true); // Reset loading state on re-evaluation
    const dummyRole = localStorage.getItem(DUMMY_ADMIN_STORAGE_KEY) as 'rider' | 'driver' | null;

    if (dummyRole) {
      setSimulatedUser({
        displayName: `Dummy Admin (${dummyRole.charAt(0).toUpperCase() + dummyRole.slice(1)})`,
        email: dummyRole === 'rider' ? DUMMY_ADMIN_RIDER_EMAIL : DUMMY_ADMIN_DRIVER_EMAIL,
        photoURL: null,
      });
      setFirebaseUser(null); // Ensure no conflict with real user state
      setIsLoadingAuth(false);
    } else {
      setSimulatedUser(null); // Clear simulated user if key is gone
      if (isFirebaseConfigured && auth) {
        const unsubscribe = auth.onAuthStateChanged((currentUser) => {
          setFirebaseUser(currentUser);
          setIsLoadingAuth(false);
        });
        return () => unsubscribe();
      } else {
        setFirebaseUser(null); // Ensure firebaseUser is also null if not configured
        setIsLoadingAuth(false);
      }
    }
  }, [clientMounted, pathname]); // Re-evaluate if pathname changes (e.g., after logout/login navigation)

  const handleLogout = async () => {
    if (clientMounted) {
      localStorage.removeItem(DUMMY_ADMIN_STORAGE_KEY);
    }
    setSimulatedUser(null); // Clear simulated user state immediately

    if (auth) {
      try {
        await auth.signOut(); // This will trigger onAuthStateChanged -> setFirebaseUser(null)
                              // and useEffect will re-run due to pathname change on navigation
      } catch (error) {
        console.error("Error signing out: ", error);
      }
    }
    // A redirect typically happens after logout, triggering the useEffect.
    // If not, states are already cleared.
  };

  if (!clientMounted || isLoadingAuth) {
    return (
      <div className="flex items-center space-x-2">
        <Skeleton className="h-8 w-16 rounded-md" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    );
  }

  const displayUser = simulatedUser || firebaseUser;

  if (!isFirebaseConfigured && !simulatedUser) { 
     return (
      <div className="flex items-center text-xs text-destructive font-semibold">
        <AlertTriangle className="mr-1 h-4 w-4" />
        <span>Firebase Not Configured</span>
      </div>
    );
  }

  if (displayUser) {
    const userDisplayName = displayUser.displayName || 'User';
    const userEmail = displayUser.email;
    const userInitial = userDisplayName ? userDisplayName.charAt(0).toUpperCase() : (userEmail ? userEmail.charAt(0).toUpperCase() : '?');

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              {displayUser.photoURL && <AvatarImage src={displayUser.photoURL} alt={userDisplayName} />}
              <AvatarFallback>
                {userInitial !== '?' ? userInitial : <UserCircle className="h-5 w-5" />}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{userDisplayName}</p>
              {userEmail && 
                <p className="text-xs leading-none text-muted-foreground">
                  {userEmail}
                </p>
              }
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/dashboard">
              <UserCircle className="mr-2 h-4 w-4" />
              <span>Dashboard</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Hide login/signup on auth pages, show on other pages if not logged in
  if (pathname === '/login' || pathname === '/signup') {
    return null;
  }

  return (
    <div className="flex items-center space-x-2">
      <Button asChild variant="ghost">
        <Link href="/login">Login</Link>
      </Button>
      <Button asChild>
        <Link href="/signup">Sign Up</Link>
      </Button>
    </div>
  );
}
