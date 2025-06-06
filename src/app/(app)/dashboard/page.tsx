
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserCircle, Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface UserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  userType?: 'rider' | 'driver';
  isOnline?: boolean;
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
            Welcome back, {welcomeName}! Manage your activity and account settings here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {userData.userType === 'rider' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Request a Ride</CardTitle>
                  <CardDescription>Set your pickup and destination to find a ride.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-muted rounded-md flex items-center justify-center mb-4">
                    <p className="text-muted-foreground">Map and location inputs will be here.</p>
                  </div>
                  <Button className="w-full" disabled>Find a Ride (Coming Soon)</Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Recent Rides</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Your past rides will appear here.</p>
                </CardContent>
              </Card>
            </div>
          )}

          {userData.userType === 'driver' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Driver Mode</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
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
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Incoming Ride Requests</CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="h-48 bg-muted rounded-md flex items-center justify-center">
                    <p className="text-muted-foreground">Active ride requests will appear here when you are online.</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>My Trips & Earnings</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Your completed trips and earnings summary will be here.</p>
                </CardContent>
              </Card>
            </div>
          )}

          {!userData.userType && (
             <p className="text-muted-foreground">User role not identified. Please complete your profile or contact support.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
