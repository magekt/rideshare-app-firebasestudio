
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, updateDoc, addDoc, collection, query, where, onSnapshot, serverTimestamp, orderBy, Timestamp, Unsubscribe, DocumentData, writeBatch, limit, FieldValue } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, firebaseConfigValues } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { UserCircle, Loader2, Navigation, CircleDot, CheckCircle2, XCircle, Hourglass, Car, User, MapPin, ListOrdered, History, CreditCard, Banknote } from 'lucide-react';
import { useForm, SubmitHandler, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';

interface UserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  userType?: 'rider' | 'driver';
  isOnline?: boolean;
  paymentMethodOnFile?: boolean;
  paymentMethodDisplay?: string;
  payoutAccountOnFile?: boolean;
  payoutAccountDisplay?: string;
}

export interface Ride {
  id: string;
  riderId: string;
  riderFirstName?: string;
  riderLastName?: string;
  pickupAddress: string;
  destinationAddress: string;
  status: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: Timestamp;
  driverId?: string;
  driverFirstName?: string;
  driverLastName?: string;
  fare: number; // Total amount rider pays
  driverEarnings: number; // Amount driver receives
  appCommission: number; // Amount app creator receives
  updatedAt?: Timestamp;
}

interface RideCreationData {
  riderId: string;
  riderFirstName?: string;
  riderLastName?: string;
  pickupAddress: string;
  destinationAddress: string;
  status: 'requested';
  createdAt: FieldValue;
  fare: number;
  driverEarnings: number;
  appCommission: number;
  updatedAt: FieldValue; // Add updatedAt for consistency on creation
}

const rideRequestSchema = z.object({
  pickupAddress: z.string().min(5, 'Pickup address is too short'),
  destinationAddress: z.string().min(5, 'Destination address is too short'),
});

type RideRequestFormValues = z.infer<typeof rideRequestSchema>;

const RideStatusIcon: React.FC<{ status: Ride['status'] }> = ({ status }) => {
  switch (status) {
    case 'requested':
      return <Hourglass className="h-4 w-4 text-yellow-500" />;
    case 'accepted':
      return <CircleDot className="h-4 w-4 text-blue-500" />;
    case 'in_progress':
      return <Navigation className="h-4 w-4 text-indigo-500" />;
    case 'completed':
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case 'cancelled':
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return null;
  }
};

interface RiderViewProps {
  userData: UserData;
  rideRequestForm: UseFormReturn<RideRequestFormValues>;
  handleRequestRide: SubmitHandler<RideRequestFormValues>;
  isSubmittingRideRequest: boolean;
  activeRiderRides: Ride[];
  riderCompletedRides: Ride[];
  renderRideListItem: (ride: Ride, userType: 'rider' | 'driver') => JSX.Element;
  handleCancelRideByRider: (rideId: string) => Promise<void>;
  isCancellingRide: string | null;
}

const RiderView: React.FC<RiderViewProps> = ({
  userData,
  rideRequestForm,
  handleRequestRide,
  isSubmittingRideRequest,
  activeRiderRides,
  riderCompletedRides,
  renderRideListItem,
  handleCancelRideByRider,
  isCancellingRide,
}) => (
  <>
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
          {/* Placeholder for map integration will go here eventually */}
          <Button type="submit" className="w-full" isLoading={isSubmittingRideRequest} disabled={isSubmittingRideRequest}>
            <Navigation className="mr-2 h-4 w-4" />
            Find a Ride
          </Button>
        </form>
      </CardContent>
    </Card>
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><ListOrdered className="mr-2 h-5 w-5 text-primary" />My Active Rides</CardTitle>
        <CardDescription>Track your current ride requests and ongoing trips.</CardDescription>
      </CardHeader>
      <CardContent>
        {activeRiderRides.length > 0 ? (
          <ul className="space-y-4">
            {activeRiderRides.map((ride) => (
              <li key={ride.id} className="p-4 border rounded-md shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-primary" /> To: {ride.destinationAddress}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      From: {ride.pickupAddress}
                    </p>
                     {ride.fare && (
                        <p className="text-sm text-muted-foreground mt-1">Est. Fare: ${ride.fare.toFixed(2)}</p>
                      )}
                    <p className="text-sm flex items-center mt-1">
                      <RideStatusIcon status={ride.status} />
                      <span className="ml-2 capitalize">{ride.status.replace('_', ' ')}</span>
                    </p>
                      {ride.driverFirstName && ride.status !== 'requested' && (
                      <p className="text-sm text-muted-foreground mt-1 flex items-center">
                        <Car className="h-4 w-4 mr-2 text-gray-500"/> Driver: {ride.driverFirstName} {ride.driverLastName}
                      </p>
                      )}
                    <p className="text-xs text-muted-foreground mt-1">
                      Requested: {ride.createdAt ? format(ride.createdAt.toDate(), 'PPpp') : 'N/A'}
                    </p>
                  </div>
                  {(ride.status === 'requested' || ride.status === 'accepted') && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleCancelRideByRider(ride.id)}
                      isLoading={isCancellingRide === ride.id}
                      disabled={isCancellingRide === ride.id}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Cancel Ride
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="h-40 bg-muted rounded-md flex items-center justify-center">
              <p className="text-muted-foreground">No active rides at the moment.</p>
          </div>
        )}
      </CardContent>
    </Card>
     <Card>
        <CardHeader>
            <CardTitle className="flex items-center"><CreditCard className="mr-2 h-5 w-5 text-primary" />Payment Method</CardTitle>
        </CardHeader>
        <CardContent>
            {userData.paymentMethodOnFile && userData.paymentMethodDisplay ? (
                <p>Your primary payment method is: <span className="font-semibold">{userData.paymentMethodDisplay}</span>.</p>
            ) : (
                <p className="text-muted-foreground">No payment method on file. Please add one in Settings (Coming Soon).</p>
            )}
        </CardContent>
    </Card>
    <Card>
      <CardHeader>
          <CardTitle className="flex items-center"><History className="mr-2 h-5 w-5 text-primary" />My Ride History</CardTitle>
          <CardDescription>View your completed or cancelled rides.</CardDescription>
      </CardHeader>
      <CardContent>
          {riderCompletedRides.length > 0 ? (
              <ul className="space-y-3">
                  {riderCompletedRides.map(ride => renderRideListItem(ride, 'rider'))}
              </ul>
          ) : (
              <div className="h-40 bg-muted rounded-md flex items-center justify-center">
                  <p className="text-muted-foreground">Your ride history will appear here.</p>
              </div>
          )}
      </CardContent>
    </Card>
  </>
);

interface DriverViewProps {
  userData: UserData;
  isDriverOnline: boolean;
  handleToggleOnlineStatus: (checked: boolean) => Promise<void>;
  isSubmittingOnlineStatus: boolean;
  incomingRides: Ride[];
  handleAcceptRide: (ride: Ride) => Promise<void>;
  isAcceptingRide: string | null;
  activeDriverRide: Ride | null;
  handleUpdateRideStatus: (rideId: string, newStatus: 'in_progress' | 'completed' | 'cancelled') => Promise<void>;
  isUpdatingRideStatus: boolean;
  driverCompletedRides: Ride[];
  renderRideListItem: (ride: Ride, userType: 'rider' | 'driver') => JSX.Element;
}

const DriverView: React.FC<DriverViewProps> = ({
  userData,
  isDriverOnline,
  handleToggleOnlineStatus,
  isSubmittingOnlineStatus,
  incomingRides,
  handleAcceptRide,
  isAcceptingRide,
  activeDriverRide,
  handleUpdateRideStatus,
  isUpdatingRideStatus,
  driverCompletedRides,
  renderRideListItem,
}) => (
  <>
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

    {!activeDriverRide && isDriverOnline && (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><ListOrdered className="mr-2 h-5 w-5 text-primary" />Incoming Ride Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {incomingRides.length > 0 ? (
            <ul className="space-y-4">
              {incomingRides.map((ride) => (
                <li key={ride.id} className="p-4 border rounded-md shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold flex items-center">
                        <User className="h-4 w-4 mr-2 text-primary" />
                        Rider: {ride.riderFirstName || 'N/A'} {ride.riderLastName}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        From: {ride.pickupAddress}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        To: {ride.destinationAddress}
                      </p>
                       {ride.driverEarnings && (
                        <p className="text-sm text-muted-foreground">Potential Earnings: ${ride.driverEarnings.toFixed(2)}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Requested: {ride.createdAt ? format(ride.createdAt.toDate(), 'PPpp') : 'N/A'}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleAcceptRide(ride)}
                      isLoading={isAcceptingRide === ride.id}
                      disabled={isAcceptingRide === ride.id || !!activeDriverRide}
                    >
                      Accept Ride
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="h-40 bg-muted rounded-md flex items-center justify-center">
              <p className="text-muted-foreground">No active ride requests at the moment.</p>
            </div>
          )}
        </CardContent>
      </Card>
    )}

    {!isDriverOnline && !activeDriverRide && (
        <Card>
          <CardHeader>
              <CardTitle className="flex items-center"><ListOrdered className="mr-2 h-5 w-5 text-primary" />Incoming Ride Requests</CardTitle>
          </CardHeader>
          <CardContent>
              <div className="h-40 bg-muted rounded-md flex items-center justify-center">
                  <p className="text-muted-foreground">Go online to see incoming ride requests.</p>
              </div>
          </CardContent>
        </Card>
    )}

    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><Car className="mr-2 h-5 w-5 text-primary" />My Current Ride</CardTitle>
        <CardDescription>Manage your active ride.</CardDescription>
      </CardHeader>
      <CardContent>
        {activeDriverRide ? (
          <div className="p-4 border rounded-md shadow-sm space-y-3">
              <div>
                  <p className="font-semibold flex items-center">
                      <User className="h-4 w-4 mr-2 text-primary" />
                      Rider: {activeDriverRide.riderFirstName} {activeDriverRide.riderLastName}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">From: {activeDriverRide.pickupAddress}</p>
                  <p className="text-sm text-muted-foreground">To: {activeDriverRide.destinationAddress}</p>
                  {activeDriverRide.driverEarnings && (
                    <p className="text-sm text-muted-foreground">Your Earnings: ${activeDriverRide.driverEarnings.toFixed(2)}</p>
                  )}
                  <p className="text-sm flex items-center mt-1">
                      <RideStatusIcon status={activeDriverRide.status} />
                      <span className="ml-2 capitalize">{activeDriverRide.status.replace('_', ' ')}</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                      Accepted: {format(activeDriverRide.updatedAt?.toDate() || activeDriverRide.createdAt.toDate(), 'PPpp')}
                  </p>
              </div>
              <div className="flex space-x-2">
                  {activeDriverRide.status === 'accepted' && (
                      <Button
                          onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'in_progress')}
                          isLoading={isUpdatingRideStatus}
                          disabled={isUpdatingRideStatus}
                          className="flex-1"
                      >
                          <Navigation className="mr-2 h-4 w-4" /> Mark as In Progress
                      </Button>
                  )}
                  {activeDriverRide.status === 'in_progress' && (
                      <Button
                          onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'completed')}
                          isLoading={isUpdatingRideStatus}
                          disabled={isUpdatingRideStatus}
                          variant="default"
                          className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                          <CheckCircle2 className="mr-2 h-4 w-4" /> Complete Ride
                      </Button>
                  )}
                  {(activeDriverRide.status === 'accepted' || activeDriverRide.status === 'in_progress') && (
                      <Button
                          onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'cancelled')}
                          isLoading={isUpdatingRideStatus}
                          disabled={isUpdatingRideStatus}
                          variant="destructive"
                          className="flex-1"
                      >
                          <XCircle className="mr-2 h-4 w-4" /> Cancel Ride
                      </Button>
                  )}
              </div>
          </div>
        ) : (
          <div className="h-40 bg-muted rounded-md flex items-center justify-center">
            <p className="text-muted-foreground">You do not have an active ride.</p>
          </div>
        )}
      </CardContent>
    </Card>

    <Card>
        <CardHeader>
            <CardTitle className="flex items-center"><Banknote className="mr-2 h-5 w-5 text-primary" />Payout Settings</CardTitle>
        </CardHeader>
        <CardContent>
            {userData.payoutAccountOnFile && userData.payoutAccountDisplay ? (
                <p>Your earnings are paid out to: <span className="font-semibold">{userData.payoutAccountDisplay}</span>.</p>
            ) : (
                <p className="text-muted-foreground">No payout account configured. Please add one in Settings (Coming Soon).</p>
            )}
        </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><History className="mr-2 h-5 w-5 text-primary" />Trip History & Earnings</CardTitle>
        <CardDescription>View your completed or cancelled trips and earnings.</CardDescription>
      </CardHeader>
      <CardContent>
        {driverCompletedRides.length > 0 ? (
            <ul className="space-y-3">
              {driverCompletedRides.map(ride => renderRideListItem(ride, 'driver'))}
            </ul>
        ) : (
          <div className="h-40 bg-muted rounded-md flex items-center justify-center">
              <p className="text-muted-foreground">Your trip history and earnings summary will appear here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  </>
);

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
  const [isAcceptingRide, setIsAcceptingRide] = React.useState<string | null>(null);

  const [activeRiderRides, setActiveRiderRides] = React.useState<Ride[]>([]);
  const [activeDriverRide, setActiveDriverRide] = React.useState<Ride | null>(null);
  const [isUpdatingRideStatus, setIsUpdatingRideStatus] = React.useState(false);
  const [isCancellingRide, setIsCancellingRide] = React.useState<string | null>(null);

  const [riderCompletedRides, setRiderCompletedRides] = React.useState<Ride[]>([]);
  const [driverCompletedRides, setDriverCompletedRides] = React.useState<Ride[]>([]);

  const rideRequestForm = useForm<RideRequestFormValues>({
    resolver: zodResolver(rideRequestSchema),
    defaultValues: {
      pickupAddress: '',
      destinationAddress: '',
    },
  });

  React.useEffect(() => {
    // Handle Firebase not configured case first and foremost
    if (!isFirebaseConfigured) {
      console.warn("Dashboard: Firebase not configured. UI will display guidance.");
      setFirebaseUser(null);
      setUserData(null);
      setIsLoading(false); // Crucial for rendering the "Not Configured" message
      return; // Stop further Firebase operations
    }

    // At this point, isFirebaseConfigured is true.
    // We still need to ensure auth object is available.
    if (!auth) {
      // This case should ideally not be reached if isFirebaseConfigured is true,
      // as firebase.ts should initialize auth. Log an error if it occurs.
      console.error("Dashboard: Firebase auth object is unexpectedly null despite configuration. Redirecting to login.");
      setFirebaseUser(null);
      setUserData(null);
      setIsLoading(false);
      router.push('/login');
      return;
    }

    // Proceed with auth state listener
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setFirebaseUser(currentUser);
        if (!db) { // Check db availability
            toast({ title: "Error", description: "Firestore database is not available.", variant: "destructive" });
            setUserData(null);
            setIsLoading(false);
            return;
        }
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            let fetchedData = userDocSnap.data() as UserData;
            // Simulate payment/payout info if not present (for demo)
            if (fetchedData.userType === 'rider' && fetchedData.paymentMethodOnFile === undefined) {
              fetchedData = { ...fetchedData, paymentMethodOnFile: true, paymentMethodDisplay: 'Visa **** **** **** 1234' };
            }
            if (fetchedData.userType === 'driver' && fetchedData.payoutAccountOnFile === undefined) {
              fetchedData = { ...fetchedData, payoutAccountOnFile: true, payoutAccountDisplay: 'Bank Account ****5678' };
            }
            setUserData(fetchedData);
            if (fetchedData.userType === 'driver') {
              setIsDriverOnline(fetchedData.isOnline || false);
            }
          } else {
            toast({ title: "User Profile Error", description: "Your user profile data was not found. Please sign up again or contact support.", variant: "destructive" });
            setUserData(null);
            // Consider signing out the user if their profile is critical and missing
            // await signOut(auth); // This would trigger the else branch below
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          toast({ title: "Data Fetch Error", description: "Could not fetch your user profile.", variant: "destructive" });
          setUserData(null);
        } finally {
          setIsLoading(false); // Ensure loading is false after attempt to fetch data
        }
      } else {
        // User is signed out or auth is not ready yet for this user
        setFirebaseUser(null);
        setUserData(null);
        setIsLoading(false);
        router.push('/login');
      }
    });

    return () => unsubscribeAuth();
  }, [router, toast]); // Dependencies: router and toast. isFirebaseConfigured, auth, db are stable post-init.

  React.useEffect(() => {
    let unsubscribeRides: Unsubscribe | undefined;
    if (isFirebaseConfigured && db && firebaseUser && userData?.userType === 'driver' && isDriverOnline && !activeDriverRide) {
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
      setIncomingRides([]);
    }
    return () => unsubscribeRides?.();
  }, [firebaseUser, userData?.userType, isDriverOnline, activeDriverRide, toast, db, isFirebaseConfigured]);

  React.useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    if (isFirebaseConfigured && db && firebaseUser && userData?.userType === 'rider') {
      const q = query(
        collection(db, 'rides'),
        where('riderId', '==', firebaseUser.uid),
        where('status', 'in', ['requested', 'accepted', 'in_progress']),
        orderBy('createdAt', 'desc')
      );
      unsubscribe = onSnapshot(q, (snapshot) => {
        const rides = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ride));
        setActiveRiderRides(rides);
      }, (error) => {
        console.error("Error fetching rider's active rides:", error);
        toast({ title: "Error", description: "Could not fetch your active rides.", variant: "destructive" });
      });
    } else {
      setActiveRiderRides([]);
    }
    return () => unsubscribe?.();
  }, [firebaseUser, userData?.userType, toast, db, isFirebaseConfigured]);

  React.useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    if (isFirebaseConfigured && db && firebaseUser && userData?.userType === 'driver') {
      const q = query(
        collection(db, 'rides'),
        where('driverId', '==', firebaseUser.uid),
        where('status', 'in', ['accepted', 'in_progress']),
        limit(1)
      );
      unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const ride = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Ride;
          setActiveDriverRide(ride);
        } else {
          setActiveDriverRide(null);
        }
      }, (error) => {
        console.error("Error fetching driver's active ride:", error);
        toast({ title: "Error", description: "Could not fetch your current ride.", variant: "destructive" });
      });
    } else {
      setActiveDriverRide(null);
    }
    return () => unsubscribe?.();
  }, [firebaseUser, userData?.userType, toast, db, isFirebaseConfigured]);

  React.useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    if (isFirebaseConfigured && db && firebaseUser && userData?.userType === 'rider') {
      const q = query(
        collection(db, 'rides'),
        where('riderId', '==', firebaseUser.uid),
        where('status', 'in', ['completed', 'cancelled']),
        orderBy('updatedAt', 'desc'), // Order by updatedAt for history
        limit(10)
      );
      unsubscribe = onSnapshot(q, (snapshot) => {
        const rides = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ride));
        setRiderCompletedRides(rides);
      }, (error) => {
        console.error("Error fetching rider's ride history:", error);
        toast({ title: "Error", description: "Could not fetch your ride history.", variant: "destructive" });
      });
    } else {
      setRiderCompletedRides([]);
    }
    return () => unsubscribe?.();
  }, [firebaseUser, userData?.userType, toast, db, isFirebaseConfigured]);

  React.useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    if (isFirebaseConfigured && db && firebaseUser && userData?.userType === 'driver') {
      const q = query(
        collection(db, 'rides'),
        where('driverId', '==', firebaseUser.uid),
        where('status', 'in', ['completed', 'cancelled']),
        orderBy('updatedAt', 'desc'), // Order by updatedAt for history
        limit(10)
      );
      unsubscribe = onSnapshot(q, (snapshot) => {
        const rides = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ride));
        setDriverCompletedRides(rides);
      }, (error) => {
        console.error("Error fetching driver's trip history:", error);
        toast({ title: "Error", description: "Could not fetch your trip history.", variant: "destructive" });
      });
    } else {
      setDriverCompletedRides([]);
    }
    return () => unsubscribe?.();
  }, [firebaseUser, userData?.userType, toast, db, isFirebaseConfigured]);


  const handleToggleOnlineStatus = async (checked: boolean) => {
    if (!isFirebaseConfigured || !db || !firebaseUser || userData?.userType !== 'driver') return;
    setIsSubmittingOnlineStatus(true);
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    try {
      await updateDoc(userDocRef, { isOnline: checked, updatedAt: serverTimestamp() });
      setIsDriverOnline(checked);
      toast({ title: "Status Updated", description: `You are now ${checked ? 'online' : 'offline'}.` });
    } catch (error) {
      console.error('Error updating online status:', error);
      toast({ title: "Update Failed", description: "Could not update your online status.", variant: "destructive" });
      setIsDriverOnline(!checked); // Revert optimistic update on error
    } finally {
      setIsSubmittingOnlineStatus(false);
    }
  };

  const handleRequestRide: SubmitHandler<RideRequestFormValues> = async (data) => {
    if (!isFirebaseConfigured || !db || !firebaseUser || !userData || userData.userType !== 'rider') return;
    setIsSubmittingRideRequest(true);
    try {
      // Placeholder fare calculation
      const rideBaseCost = 5 + (data.pickupAddress.length + data.destinationAddress.length) * 0.05;
      const commissionPercentage = 0.01; // 1%

      const calculatedAppCommission = parseFloat((rideBaseCost * commissionPercentage).toFixed(2));
      const calculatedDriverEarnings = parseFloat(rideBaseCost.toFixed(2)); // Driver gets the base cost
      const calculatedTotalFareForRider = parseFloat((calculatedDriverEarnings + calculatedAppCommission).toFixed(2));

      const newRideEntry: RideCreationData = {
        riderId: firebaseUser.uid,
        riderFirstName: userData.firstName || 'Rider',
        riderLastName: userData.lastName || '',
        pickupAddress: data.pickupAddress,
        destinationAddress: data.destinationAddress,
        status: 'requested' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(), // Initialize updatedAt
        fare: calculatedTotalFareForRider,
        driverEarnings: calculatedDriverEarnings,
        appCommission: calculatedAppCommission,
      };
      await addDoc(collection(db, 'rides'), newRideEntry);
      toast({ title: "Ride Requested", description: "We're looking for a driver for you!" });
      rideRequestForm.reset();
    } catch (error) {
      console.error('Error requesting ride:', error);
      toast({ title: "Request Failed", description: "Could not request your ride. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmittingRideRequest(false);
    }
  };

  const handleAcceptRide = async (ride: Ride) => {
    if (!isFirebaseConfigured || !db || !firebaseUser || !userData || userData.userType !== 'driver' || activeDriverRide) return;
    setIsAcceptingRide(ride.id);

    const rideDocRef = doc(db, 'rides', ride.id);
    const driverDocRef = doc(db, 'users', firebaseUser.uid);

    try {
      const rideSnap = await getDoc(rideDocRef);
      if (!rideSnap.exists() || rideSnap.data()?.status !== 'requested') {
        toast({ title: "Ride Unavailable", description: "This ride is no longer available or already accepted.", variant: "destructive" });
        setIncomingRides(prev => prev.filter(r => r.id !== ride.id));
        setIsAcceptingRide(null);
        return;
      }

      const driverDocSnap = await getDoc(driverDocRef);
      if (!driverDocSnap.exists()) {
        console.error("Error accepting ride: Driver's own user data not found in Firestore for UID:", firebaseUser.uid);
        toast({ title: "Profile Error", description: "Your user profile could not be found. Cannot accept ride.", variant: "destructive" });
        setIsAcceptingRide(null);
        return;
      }
      const driverData = driverDocSnap.data() as UserData;

      const batch = writeBatch(db);
      batch.update(rideDocRef, {
        status: 'accepted' as const,
        driverId: firebaseUser.uid,
        driverFirstName: driverData.firstName || 'Driver',
        driverLastName: driverData.lastName || '',
        updatedAt: serverTimestamp(),
      });

      // Optionally, update driver's status if needed (e.g., mark as on a trip)
      // batch.update(driverDocRef, { isOnTrip: true }); // Example

      await batch.commit();
      toast({ title: "Ride Accepted", description: `You've accepted the ride from ${ride.riderFirstName}.` });
      // ActiveDriverRide will be updated by its own useEffect listener
    } catch (error) {
      console.error("Error accepting ride:", error);
      toast({ title: "Accept Failed", description: "Could not accept the ride. Please try again.", variant: "destructive" });
    } finally {
      setIsAcceptingRide(null);
    }
  };

  const handleUpdateRideStatus = async (rideId: string, newStatus: 'in_progress' | 'completed' | 'cancelled') => {
    if (!isFirebaseConfigured || !db || !firebaseUser || !userData || userData.userType !== 'driver' || !activeDriverRide) return;
    if (activeDriverRide.id !== rideId) return;

    setIsUpdatingRideStatus(true);
    const rideDocRef = doc(db, 'rides', rideId);
    try {
      // Fetch the latest ride data to ensure earnings are current if they could change
      const rideDataSnap = await getDoc(rideDocRef);
      if (!rideDataSnap.exists()) {
          toast({ title: "Ride Not Found", description: "The ride details could not be found.", variant: "destructive" });
          setIsUpdatingRideStatus(false);
          setActiveDriverRide(null); // Clear active ride if it no longer exists
          return;
      }
      const currentRideData = rideDataSnap.data() as Ride;

      let updateData: Partial<Ride> = { status: newStatus, updatedAt: serverTimestamp() as Timestamp };

      await updateDoc(rideDocRef, updateData as DocumentData);

      if (newStatus === 'completed') {
        toast({ title: "Ride Completed!", description: `Your earnings of $${currentRideData.driverEarnings.toFixed(2)} will be processed to ${userData.payoutAccountDisplay || 'your account'}.` });
      } else if (newStatus === 'cancelled') {
        toast({ title: "Ride Cancelled", description: `The ride has been cancelled.` });
      } else {
        toast({ title: "Ride Updated", description: `Ride marked as ${newStatus.replace('_', ' ')}.` });
      }

      // ActiveDriverRide will be updated by its useEffect or cleared if status is terminal
      if (newStatus === 'completed' || newStatus === 'cancelled') {
        // setActiveDriverRide(null); // This will be handled by the useEffect listening to activeDriverRide
      }
    } catch (error) {
      console.error(`Error updating ride to ${newStatus}:`, error);
      toast({ title: "Update Failed", description: `Could not mark ride as ${newStatus}.`, variant: "destructive" });
    } finally {
      setIsUpdatingRideStatus(false);
    }
  };

  const handleCancelRideByRider = async (rideId: string) => {
    if (!isFirebaseConfigured || !db ||!firebaseUser || userData?.userType !== 'rider') return;

    const rideToCancel = activeRiderRides.find(ride => ride.id === rideId);
    if (!rideToCancel || (rideToCancel.status !== 'requested' && rideToCancel.status !== 'accepted')) {
      toast({ title: "Cannot Cancel", description: "This ride cannot be cancelled at its current stage.", variant: "destructive" });
      return;
    }

    setIsCancellingRide(rideId);
    const rideDocRef = doc(db, 'rides', rideId);
    try {
      await updateDoc(rideDocRef, {
        status: 'cancelled' as const,
        updatedAt: serverTimestamp(),
      });
      toast({ title: "Ride Cancelled", description: "Your ride request has been cancelled." });
    } catch (error) {
      console.error('Error cancelling ride by rider:', error);
      toast({ title: "Cancellation Failed", description: "Could not cancel your ride. Please try again.", variant: "destructive" });
    } finally {
      setIsCancellingRide(null);
    }
  };

  const renderRideListItem = (ride: Ride, userType: 'rider' | 'driver') => (
    <li key={ride.id} className="p-4 border rounded-md shadow-sm space-y-1">
      <div className="flex justify-between items-start">
        <div className="flex-grow">
          <p className="font-semibold flex items-center">
            <MapPin className="h-4 w-4 mr-2 text-primary" /> To: {ride.destinationAddress}
          </p>
          <p className="text-sm text-muted-foreground">
            From: {ride.pickupAddress}
          </p>
        </div>
        <div className="flex items-center text-sm">
            <RideStatusIcon status={ride.status} />
            <span className="ml-2 capitalize">{ride.status.replace('_', ' ')}</span>
        </div>
      </div>
      <div className="text-xs text-muted-foreground space-y-0.5">
        {userType === 'rider' && ride.driverFirstName && (
            <p className="flex items-center"><Car className="h-3 w-3 mr-1.5"/> Driver: {ride.driverFirstName} {ride.driverLastName}</p>
        )}
        {userType === 'driver' && ride.riderFirstName && (
            <p className="flex items-center"><User className="h-3 w-3 mr-1.5"/> Rider: {ride.riderFirstName} {ride.riderLastName}</p>
        )}
        <p>Date: {format(ride.updatedAt?.toDate() || ride.createdAt.toDate(), 'PPpp')}</p>
        {ride.status === 'completed' && userType === 'rider' && ride.fare && (
            <p>Total Fare: ${ride.fare.toFixed(2)}</p>
        )}
        {ride.status === 'completed' && userType === 'driver' && ride.driverEarnings && (
            <p>Your Earnings: ${ride.driverEarnings.toFixed(2)}</p>
        )}
      </div>
    </li>
  );

   if (!isFirebaseConfigured && !isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 flex justify-center items-center min-h-[calc(100vh-var(--header-height)-2rem)]">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <CardTitle className="text-2xl text-destructive">Firebase Not Configured</CardTitle>
             <CardDescription>
               The application cannot connect to Firebase. This might be because the Firebase Studio environment is not linked to a Firebase project, or environment variables (e.g., in <code>.env.local</code>) are missing or incorrect.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <p className="text-muted-foreground">
              Please ensure your Firebase project credentials (API Key, Auth Domain, Project ID) are correctly set up.
              If using Firebase Studio, ensure it's properly linked to a Firebase project.
              If running locally, check your <code>.env.local</code> file.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              After configuring, you might need to restart your development server or refresh the Studio environment.
            </p>
            {/* For debugging, uncomment to see config values used:
            <details className="mt-4 text-xs text-left bg-muted p-2 rounded">
              <summary>Current Configuration (for debugging)</summary>
              <pre className="overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(firebaseConfigValues, null, 2)}
              </pre>
            </details> */}
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push('/')} className="w-full">Go to Homepage</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }


  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 flex justify-center items-center min-h-[calc(100vh-var(--header-height)-2rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!firebaseUser || !userData) {
    // This case implies that Firebase is configured, but the user is not authenticated
    // or user data couldn't be fetched. The auth useEffect should redirect to /login.
    // If this screen is shown, it's likely a transient state or an unexpected issue.
    return (
      <div className="container mx-auto p-4 md:p-8 flex flex-col justify-center items-center min-h-[calc(100vh-var(--header-height)-2rem)]">
        <p className="text-muted-foreground">Redirecting to login or resolving user session...</p>
        <Loader2 className="h-8 w-8 animate-spin text-primary mt-4" />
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
            Welcome back, {welcomeName}! Manage your activity here.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {userData.userType === 'rider' && (
            <RiderView
              userData={userData}
              rideRequestForm={rideRequestForm}
              handleRequestRide={handleRequestRide}
              isSubmittingRideRequest={isSubmittingRideRequest}
              activeRiderRides={activeRiderRides}
              riderCompletedRides={riderCompletedRides}
              renderRideListItem={renderRideListItem}
              handleCancelRideByRider={handleCancelRideByRider}
              isCancellingRide={isCancellingRide}
            />
          )}

          {userData.userType === 'driver' && (
            <DriverView
              userData={userData}
              isDriverOnline={isDriverOnline}
              handleToggleOnlineStatus={handleToggleOnlineStatus}
              isSubmittingOnlineStatus={isSubmittingOnlineStatus}
              incomingRides={incomingRides}
              handleAcceptRide={handleAcceptRide}
              isAcceptingRide={isAcceptingRide}
              activeDriverRide={activeDriverRide}
              handleUpdateRideStatus={handleUpdateRideStatus}
              isUpdatingRideStatus={isUpdatingRideStatus}
              driverCompletedRides={driverCompletedRides}
              renderRideListItem={renderRideListItem}
            />
          )}

          {!userData.userType && (
             <p className="text-muted-foreground">User role not identified. Please complete your profile or contact support.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
