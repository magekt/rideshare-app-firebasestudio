
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCircle, Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface UserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  userType?: 'rider' | 'driver';
  isOnline?: boolean; // Added for drivers
  // Add other fields as necessary
}

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [firebaseUser, setFirebaseUser] = React.useState<FirebaseUser | null>(null);
  const [userData, setUserData] = React.useState<UserData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isDriverOnline, setIsDriverOnline] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);


  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setFirebaseUser(currentUser);
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const fetchedData = userDocSnap.data() as UserData;
            setUserData(fetchedData);
            if (fetchedData.userType === 'driver') {
              setIsDriverOnline(fetchedData.isOnline || false);
            }
          } else {
            console.error('No such user document!');
            setUserData(null);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          setUserData(null);
          toast({
            title: "Error",
            description: "Could not fetch user data.",
            variant: "destructive",
          });
        }
      } else {
        router.push('/login');
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [router, toast]);

  const handleToggleOnlineStatus = async (checked: boolean) => {
    if (!firebaseUser || userData?.userType !== 'driver') return;

    setIsSubmitting(true);
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    try {
      await updateDoc(userDocRef, { isOnline: checked });
      setIsDriverOnline(checked);
      toast({
        title: "Status Updated",
        description: `You are now ${checked ? 'online' : 'offline'}.`,
      });
    } catch (error) {
      console.error('Error updating online status:', error);
      toast({
        title: "Update Failed",
        description: "Could not update your online status. Please try again.",
        variant: "destructive",
      });
      // Revert optimistic update on error
      setIsDriverOnline(!checked);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 flex justify-center items-center min-h-[calc(100vh-var(--header-height)-2rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!firebaseUser || !userData) {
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
              <div className="h-64 bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Map and Ride Request Form will be here.</p>
              </div>
            </div>
          )}

          {userData.userType === 'driver' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold">Driver Mode</h3>
                <div className="flex items-center space-x-2 mt-2">
                  <Switch
                    id="online-status"
                    checked={isDriverOnline}
                    onCheckedChange={handleToggleOnlineStatus}
                    disabled={isSubmitting}
                    aria-label={isDriverOnline ? "Go offline" : "Go online"}
                  />
                  <Label htmlFor="online-status" className="text-base">
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin inline-block mr-1" /> : null}
                    {isDriverOnline ? 'You are Online' : 'You are Offline'}
                  </Label>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Toggle your availability to receive ride requests.
                </p>
              </div>

              <div>
                <h4 className="text-lg font-semibold">Incoming Ride Requests</h4>
                 <div className="mt-2 h-48 bg-muted rounded-md flex items-center justify-center">
                  <p className="text-muted-foreground">Ride requests will appear here.</p>
                </div>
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
