
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, updateDoc, addDoc, collection, query, where, onSnapshot, serverTimestamp, orderBy, Timestamp, Unsubscribe, DocumentData } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { UserCircle, Loader2, Navigation, CircleDot, CheckCircle2, XCircle, Hourglass } from 'lucide-react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

interface UserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  userType?: 'rider' | 'driver';
  isOnline?: boolean;
}

const rideRequestSchema = z.object({
  pickupAddress: z.string().min(5, 'Pickup address is too short'),
  destinationAddress: z.string().min(5, 'Destination address is too short'),
});

type RideRequestFormValues = z.infer<typeof rideRequestSchema>;

interface Ride {
  id: string;
  riderId: string;
  riderFirstName?: string;
  riderLastName?: string;
  pickupAddress: string;
  destinationAddress: string;
  status: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: Timestamp; // Firestore Timestamp
  driverId?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [firebaseUser, setFirebaseUser] = React.useState<FirebaseUser | null>(null);
  const [userData, setUserData] = React.useState<UserData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isDriverOnline, setIsDriverOnline] = React.useState(false);
  const [isSubmittingOnlineStatus, setIsSubmittingOnlineStatus] = React.useState(false);
  const [isSubmittingRideRequest, setIsSubmittingRideRequest] = React.useState(false);
  const [incomingRides, setIncomingRides] = React.useState<Ride[]>([]);
  const [isAcceptingRide, setIsAcceptingRide] = React.useState<string | null>(null); // Stores ID of ride being accepted

  const rideRequestForm = useForm<RideRequestFormValues>({
    resolver: zodResolver(rideRequestSchema),
    defaultValues: {
      pickupAddress: '',
      destinationAddress: '',
    },
  });

  React.useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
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
            toast({ title: "Error", description: "User data not found.", variant: "destructive" });
            setUserData(null);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          toast({ title: "Error", description: "Could not fetch user data.", variant: "destructive" });
          setUserData(null);
        }
      } else {
        router.push('/login');
      }
      setIsLoading(false);
    });

    return () => unsubscribeAuth();
  }, [router, toast]);

  // Effect for fetching incoming ride requests for drivers
  React.useEffect(() => {
    let unsubscribeRides: Unsubscribe | undefined;

    if (firebaseUser && userData?.userType === 'driver' && isDriverOnline) {
      const ridesQuery = query(
        collection(db, 'rides'),
        where('status', '==', 'requested'),
        orderBy('createdAt', 'desc')
      );

      unsubscribeRides = onSnapshot(ridesQuery, (snapshot) => {
        const ridesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ride));
        setIncomingRides(ridesData);
      }, (error) => {
        console.error("Error fetching ride requests:", error);
        toast({ title: "Error", description: "Could not fetch ride requests.", variant: "destructive" });
      });
    } else {
      setIncomingRides([]); // Clear rides if driver is offline or not a driver
    }

    return () => {
      if (unsubscribeRides) {
        unsubscribeRides();
      }
    };
  }, [firebaseUser, userData?.userType, isDriverOnline, toast]);


  const handleToggleOnlineStatus = async (checked: boolean) => {
    if (!firebaseUser || userData?.userType !== 'driver') return;

    setIsSubmittingOnlineStatus(true);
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
      toast({ title: "Update Failed", description: "Could not update your online status.", variant: "destructive" });
      setIsDriverOnline(!checked); // Revert UI on error
    } finally {
      setIsSubmittingOnlineStatus(false);
    }
  };

  const handleRequestRide: SubmitHandler<RideRequestFormValues> = async (data) => {
    if (!firebaseUser || userData?.userType !== 'rider') return;
    setIsSubmittingRideRequest(true);
    try {
      const newRide = {
        riderId: firebaseUser.uid,
        riderFirstName: userData?.firstName || 'N/A',
        riderLastName: userData?.lastName || '',
        pickupAddress: data.pickupAddress,
        destinationAddress: data.destinationAddress,
        status: 'requested' as const,
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'rides'), newRide);
      toast({ title: "Ride Requested", description: "We're looking for a driver for you!" });
      rideRequestForm.reset();
    } catch (error) {
      console.error('Error requesting ride:', error);
      toast({ title: "Request Failed", description: "Could not request your ride. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmittingRideRequest(false);
    }
  };

  const handleAcceptRide = async (rideId: string) => {
    if (!firebaseUser || userData?.userType !== 'driver') return;
    setIsAcceptingRide(rideId);
    try {
      const rideDocRef = doc(db, 'rides', rideId);
      await updateDoc(rideDocRef, {
        status: 'accepted' as const,
        driverId: firebaseUser.uid,
      });
      toast({ title: "Ride Accepted", description: "You've accepted the ride." });
    } catch (error) {
      console.error("Error accepting ride:", error);
      toast({ title: "Accept Failed", description: "Could not accept the ride. Please try again.", variant: "destructive" });
    } finally {
      setIsAcceptingRide(null);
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
    // This case should ideally be handled by the auth listener redirecting to /login
    // But as a fallback:
    return (
      <div className="container mx-auto p-4 md:p-8">
        <p>Error loading user data or not authenticated. Redirecting to login...</p>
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
              {userData.userType === 'rider' ? 'Rider Dashboard' : 'Driver Dashboard'}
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
                  <form onSubmit={rideRequestForm.handleSubmit(handleRequestRide)} className="space-y-4">
                    <div>
                      <Label htmlFor="pickupAddress">Pickup Address</Label>
                      <Input
                        id="pickupAddress"
                        placeholder="Enter pickup location"
                        {...rideRequestForm.register('pickupAddress')}
                        className="mt-1"
                      />
                      {rideRequestForm.formState.errors.pickupAddress && (
                        <p className="text-sm text-destructive mt-1">{rideRequestForm.formState.errors.pickupAddress.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="destinationAddress">Destination Address</Label>
                      <Input
                        id="destinationAddress"
                        placeholder="Enter destination"
                        {...rideRequestForm.register('destinationAddress')}
                        className="mt-1"
                      />
                      {rideRequestForm.formState.errors.destinationAddress && (
                        <p className="text-sm text-destructive mt-1">{rideRequestForm.formState.errors.destinationAddress.message}</p>
                      )}
                    </div>
                    <Button type="submit" className="w-full" isLoading={isSubmittingRideRequest} disabled={isSubmittingRideRequest}>
                      <Navigation className="mr-2 h-4 w-4" />
                      Find a Ride
                    </Button>
                  </form>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>My Rides</CardTitle>
                  <CardDescription>Track your current and past rides.</CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Placeholder for current/past rides list */}
                  <div className="h-40 bg-muted rounded-md flex items-center justify-center">
                     <p className="text-muted-foreground">Your ride activity will appear here.</p>
                  </div>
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
                      disabled={isSubmittingOnlineStatus}
                      aria-label={isDriverOnline ? "Go offline" : "Go online"}
                    />
                    <Label htmlFor="online-status" className="text-base">
                      {isSubmittingOnlineStatus ? <Loader2 className="h-4 w-4 animate-spin inline-block mr-1" /> : null}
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
                  {isDriverOnline ? (
                    incomingRides.length > 0 ? (
                      <ul className="space-y-4">
                        {incomingRides.map((ride) => (
                          <li key={ride.id} className="p-4 border rounded-md shadow-sm">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-semibold">
                                  Rider: {ride.riderFirstName} {ride.riderLastName}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  From: {ride.pickupAddress}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  To: {ride.destinationAddress}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Requested: {new Date(ride.createdAt.seconds * 1000).toLocaleString()}
                                </p>
                              </div>
                              <Button 
                                size="sm" 
                                onClick={() => handleAcceptRide(ride.id)}
                                isLoading={isAcceptingRide === ride.id}
                                disabled={isAcceptingRide === ride.id}
                              >
                                Accept Ride
                              </Button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="h-48 bg-muted rounded-md flex items-center justify-center">
                        <p className="text-muted-foreground">No active ride requests at the moment.</p>
                      </div>
                    )
                  ) : (
                     <div className="h-48 bg-muted rounded-md flex items-center justify-center">
                        <p className="text-muted-foreground">Go online to see incoming ride requests.</p>
                      </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>My Current Ride / Trip History</CardTitle>
                  <CardDescription>Manage active rides and view completed trips.</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="h-48 bg-muted rounded-md flex items-center justify-center">
                    <p className="text-muted-foreground">Your active ride and trip history will appear here.</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>My Earnings</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Your earnings summary will be here.</p>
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


    