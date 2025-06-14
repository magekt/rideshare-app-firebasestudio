
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { usePathname } from 'next/navigation';
import { UserCircle, LogOut, AlertTriangle, ShieldAlert } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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

    setIsLoadingAuth(true);
    let unsubscribeFirebase: (() => void) | null = null;
    const dummyRoleFromStorage = localStorage.getItem(DUMMY_ADMIN_STORAGE_KEY) as 'rider' | 'driver' | null;

    if (dummyRoleFromStorage) {
      if (DUMMY_ADMIN_RIDER_EMAIL && DUMMY_ADMIN_DRIVER_EMAIL) {
        setSimulatedUser({
          displayName: `Dummy Admin (${dummyRoleFromStorage.charAt(0).toUpperCase() + dummyRoleFromStorage.slice(1)})`,
          email: dummyRoleFromStorage === 'rider' ? DUMMY_ADMIN_RIDER_EMAIL : DUMMY_ADMIN_DRIVER_EMAIL,
          photoURL: null,
        });
        setFirebaseUser(null); 
        setIsLoadingAuth(false);
        return; 
      } else {
        console.warn(
          "AuthLinks: Dummy admin key found in localStorage, but required DUMMY_ADMIN_..._EMAIL constants are missing or undefined. Clearing key and falling back to Firebase auth."
        );
        localStorage.removeItem(DUMMY_ADMIN_STORAGE_KEY);
        setSimulatedUser(null);
      }
    } else {
      setSimulatedUser(null);
    }

    if (isFirebaseConfigured && auth) {
      unsubscribeFirebase = auth.onAuthStateChanged((currentUser) => {
        if (!localStorage.getItem(DUMMY_ADMIN_STORAGE_KEY) || !(DUMMY_ADMIN_RIDER_EMAIL && DUMMY_ADMIN_DRIVER_EMAIL)) {
           setFirebaseUser(currentUser);
        }
        setIsLoadingAuth(false);
      });
    } else {
      setFirebaseUser(null);
      setIsLoadingAuth(false);
    }
    
    return () => {
      if (unsubscribeFirebase) {
        unsubscribeFirebase();
      }
    };
  }, [clientMounted, pathname]);


  const handleLogout = async () => {
    if (clientMounted) {
      localStorage.removeItem(DUMMY_ADMIN_STORAGE_KEY);
    }
    setSimulatedUser(null); 

    if (auth) {
      try {
        await auth.signOut();
        // setFirebaseUser(null) will be handled by onAuthStateChanged if listener is active
      } catch (error) {
        console.error("Error signing out: ", error);
      }
    } else {
      // If auth is null (Firebase not configured), ensure firebaseUser state is also null
      setFirebaseUser(null);
    }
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
      <div className="flex items-center space-x-2">
        {simulatedUser && (
          <Badge variant="outline" className="border-orange-500 text-orange-500">
            <ShieldAlert className="mr-1 h-3 w-3" />
            DEV MODE
          </Badge>
        )}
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
      </div>
    );
  }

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
