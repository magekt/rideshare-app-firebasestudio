
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCircle, Loader2 } from 'lucide-react'; // Added Loader2

interface UserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  userType?: 'rider' | 'driver';
  // Add other fields as necessary
}

export default function DashboardPage() {
  const router = useRouter();
  const [firebaseUser, setFirebaseUser] = React.useState<FirebaseUser | null>(null);
  const [userData, setUserData] = React.useState<UserData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setFirebaseUser(currentUser);
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            setUserData(userDocSnap.data() as UserData);
          } else {
            console.error('No such user document!');
            // Handle case where user exists in Auth but not Firestore
            // For now, treat as an error or incomplete profile
            setUserData(null); 
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          setUserData(null);
        }
      } else {
        // No user is signed in.
        router.push('/login');
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 flex justify-center items-center min-h-[calc(100vh-var(--header-height)-2rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!firebaseUser || !userData) {
    // This case should ideally be handled by the redirect or a more specific error UI
    return (
      <div className="container mx-auto p-4 md:p-8">
        <p>Error loading user data or not authenticated.</p>
      </div>
    );
  }

  const welcomeName = userData.firstName || userData.email || 'User';

  return (
    <div className="container mx-auto p-4 md:p-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <UserCircle className="h-8 w-8 text-primary" />
            <CardTitle className="text-2xl md:text-3xl">
              {userData.userType === 'rider'
                ? 'Rider Dashboard'
                : userData.userType === 'driver'
                ? 'Driver Dashboard'
                : 'Dashboard'}
            </CardTitle>
          </div>
          <CardDescription>
            Welcome back, {welcomeName}! Manage your rides and account settings here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {userData.userType === 'rider' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Ready for a ride?</h3>
              <p>Use the map to set your pickup and destination.</p>
              {/* Placeholder for Map component and ride request form */}
              <div className="h-64 bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Map and Ride Request Form will be here.</p>
              </div>
            </div>
          )}

          {userData.userType === 'driver' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Driver Mode</h3>
              <p>Toggle your availability and manage incoming ride requests.</p>
              {/* Placeholder for Driver controls */}
              <div className="h-64 bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Driver Controls (Online/Offline, Requests) will be here.</p>
              </div>
            </div>
          )}

          {!userData.userType && (
             <p className="text-muted-foreground">User role not identified. Please complete your profile.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
