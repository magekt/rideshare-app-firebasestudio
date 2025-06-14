
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { isFirebaseConfigured, auth, db } from '@/lib/firebase';
import FirebaseNotConfiguredCard from '@/components/FirebaseNotConfiguredCard';
import type { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, onSnapshot, collection, query, where, updateDoc, addDoc, serverTimestamp, orderBy, Timestamp } from 'firebase/firestore';
import { Car, ListOrdered, History, CarFront, ToggleRight, CheckCircle, XCircle, Clock, CreditCard, Banknote } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

interface UserData {
  uid: string;
  email: string;
  displayName: string;
  role: 'rider' | 'driver';
  isOnline?: boolean;
  vehicleDetails?: string;
  paymentMethod?: string;
}

interface RideRequest {
  id: string;
  riderId: string;
  riderName: string;
  origin: string;
  destination: string;
  rideType: string;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  driverId?: string;
  driverName?: string;
  createdAt: Timestamp | Date; 
  updatedAt?: Timestamp | Date;
  price?: number;
}

const DUMMY_ADMIN_STORAGE_KEY = 'simulatedDummyAdminRole';

const formatRideTimestamp = (timestamp: Timestamp | Date | undefined): string => {
  if (!timestamp) return 'N/A';
  const date = timestamp instanceof Date ? timestamp : timestamp.toDate();
  return format(date, 'MMM d, yyyy, h:mm a');
};

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [firebaseUser, setFirebaseUser] = React.useState<FirebaseUser | null>(null);
  const [userData, setUserData] = React.useState<UserData | null>(null);
  const [isLoadingUser, setIsLoadingUser] = React.useState(true);
  const [isLoadingData, setIsLoadingData] = React.useState(true);
  const [clientMounted, setClientMounted] = React.useState(false);

  const [origin, setOrigin] = React.useState('');
  const [destination, setDestination] = React.useState('');
  const [rideType, setRideType] = React.useState('standard');
  const [activeRiderRides, setActiveRiderRides] = React.useState<RideRequest[]>([]);
  const [riderRideHistory, setRiderRideHistory] = React.useState<RideRequest[]>([]);

  const [isDriverOnline, setIsDriverOnline] = React.useState(false);
  const [incomingRideRequests, setIncomingRideRequests] = React.useState<RideRequest[]>([]);
  const [activeDriverRide, setActiveDriverRide] = React.useState<RideRequest | null>(null);
  const [driverTripHistory, setDriverTripHistory] = React.useState<RideRequest[]>([]);

  React.useEffect(() => {
    setClientMounted(true);
  }, []);

  React.useEffect(() => {
    if (!clientMounted) return;

    const simulatedRole = localStorage.getItem(DUMMY_ADMIN_STORAGE_KEY);
    if (simulatedRole) {
      const role = simulatedRole as 'rider' | 'driver';
      const dummyEmail = role === 'rider' ? 'admin-rider@example.com' : 'admin-driver@example.com';
      
      const mockUserData: UserData = {
        uid: 'dummy-admin-id',
        email: dummyEmail,
        displayName: `Dummy Admin (${role.charAt(0).toUpperCase() + role.slice(1)})`,
        role: role,
        isOnline: role === 'driver' ? true : undefined,
        vehicleDetails: role === 'driver' ? 'Dummy Vehicle - Sedan 2023' : undefined,
        paymentMethod: role === 'rider' ? 'Visa **** 1234' : undefined,
      };
      setUserData(mockUserData);

      const mockFirebaseUser = {
          uid: 'dummy-admin-id',
          email: dummyEmail,
          displayName: `Dummy Admin (${role.charAt(0).toUpperCase() + role.slice(1)})`,
          emailVerified: true, isAnonymous: false, metadata: {},
          providerData: [], providerId: 'password', refreshToken: '', tenantId: null,
          delete: async () => {}, getIdToken: async () => 'dummy-token',
          getIdTokenResult: async () => ({ token: 'dummy-token' } as any),
          reload: async () => {}, toJSON: () => ({}),
          photoURL: null, phoneNumber: null,
      } as FirebaseUser;
      setFirebaseUser(mockFirebaseUser);
      
      if (role === 'driver') {
        setIsDriverOnline(mockUserData.isOnline || false);
        setIncomingRideRequests([
            { id: 'dummy-ride-1', riderId: 'rider-dummy-1', riderName: 'Dummy Rider A', origin: '123 Fake St', destination: '789 Real Ave', rideType: 'standard', status: 'pending', createdAt: new Date(), price: 15, updatedAt: new Date() },
            { id: 'dummy-ride-2', riderId: 'rider-dummy-2', riderName: 'Dummy Rider B', origin: '456 Main St', destination: '101 Alt Rd', rideType: 'xl', status: 'pending', createdAt: new Date(Date.now() - 3600000), price: 25, updatedAt: new Date(Date.now() - 3600000) },
        ]);
        // Example: Pre-populate an active ride for dummy driver for testing
        // setActiveDriverRide({ id: 'dummy-active-driver-ride', riderId: 'rider-dummy-z', riderName: 'Dummy Rider Z', origin: 'Driver Pickup Now', destination: 'Driver Dropoff Now', rideType: 'premium', status: 'accepted', driverId: 'dummy-admin-id', driverName: 'Dummy Admin (Driver)', createdAt: new Date(Date.now() - 1800000), price: 40, updatedAt: new Date(Date.now() - 1800000)});
        setActiveDriverRide(null); // Or start with no active ride
        setDriverTripHistory([
             { id: 'dummy-history-trip-1', riderId: 'rider-dummy-c', riderName: 'Dummy Rider C', origin: 'Driver Old Pickup', destination: 'Driver Old Dropoff', rideType: 'standard', status: 'completed', driverId: 'dummy-admin-id', driverName: 'Dummy Admin (Driver)', createdAt: new Date(Date.now() - 172800000), price: 22, updatedAt: new Date(Date.now() - 172800000) },
        ]);

      } else if (role === 'rider') {
        setActiveRiderRides([
            { id: 'dummy-active-ride-1', riderId: 'dummy-admin-id', riderName: 'Dummy Admin (Rider)', origin: 'My Home', destination: 'Work', rideType: 'standard', status: 'accepted', driverId: 'driver-dummy-x', driverName: 'Driver X', createdAt: new Date(Date.now() - 7200000), price: 18, updatedAt: new Date(Date.now() - 7200000) },
        ]);
        setRiderRideHistory([
             { id: 'dummy-history-ride-1', riderId: 'dummy-admin-id', riderName: 'Dummy Admin (Rider)', origin: 'Previous Spot', destination: 'Old Hangout', rideType: 'premium', status: 'completed', driverId: 'driver-dummy-y', driverName: 'Driver Y', createdAt: new Date(Date.now() - 86400000), price: 35, updatedAt: new Date(Date.now() - 86400000) },
        ]);
      }
      
      setIsLoadingUser(false);
      setIsLoadingData(false); 
      localStorage.removeItem(DUMMY_ADMIN_STORAGE_KEY); 
      return; 
    }

    if (!isFirebaseConfigured || !auth) {
      // Let dummy admin proceed even if Firebase isn't configured for real use
      if (clientMounted && !localStorage.getItem(DUMMY_ADMIN_STORAGE_KEY)) {
          router.push('/login');
      }
      setIsLoadingUser(false); // Ensure loading user state is resolved
      setIsLoadingData(false); // Ensure loading data state is resolved if we can't proceed
      return;
    }

    const unsubscribeAuth = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setFirebaseUser(user);
        if (db) {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const fetchedUserData = userDocSnap.data() as UserData;
            setUserData(fetchedUserData);
            if (fetchedUserData.role === 'driver') {
              setIsDriverOnline(fetchedUserData.isOnline || false);
            }
          } else {
            toast({ title: "Error", description: "User data not found.", variant: "destructive" });
            if (auth) auth.signOut(); 
          }
        }
      } else {
        router.push('/login');
      }
      setIsLoadingUser(false);
    });
    return () => unsubscribeAuth();
  }, [clientMounted, router, toast]);

  React.useEffect(() => {
    if (!clientMounted) {
        return; // Wait for client mount
    }

    // If it's a dummy admin, all data setup (including isLoadingData=false) is done by the first useEffect.
    // So, just exit to prevent Firebase listeners.
    if (userData?.uid === 'dummy-admin-id') {
        if (isLoadingData) setIsLoadingData(false); // Safeguard
        return;
    }

    // For real users: if essential Firebase services or user context is missing, we can't fetch data.
    if (!db || !auth || !firebaseUser || !userData) {
        if (isLoadingData) setIsLoadingData(false); // Can't proceed, so not loading
        if ((!db || !auth) && firebaseUser && userData) { // Only warn if user is real but services are missing
             console.warn("Dashboard: Firebase db or auth not available for real user data fetching.");
        }
        return;
    }
    
    // Proceed with setting up Firebase listeners for a real user
    setIsLoadingData(true);
    let unsubscribers: (() => void)[] = [];

    if (userData.role === 'rider') {
      const activeRidesQuery = query(
        collection(db, 'rides'),
        where('riderId', '==', firebaseUser.uid),
        where('status', 'in', ['pending', 'accepted', 'in_progress']),
        orderBy('createdAt', 'desc')
      );
      unsubscribers.push(onSnapshot(activeRidesQuery, (snapshot) => {
        setActiveRiderRides(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RideRequest)));
      }, (error) => { console.error("Error fetching active rider rides:", error); toast({title: "Error", description: "Could not fetch active rides.", variant: "destructive"}); }));

      const historyRidesQuery = query(
        collection(db, 'rides'),
        where('riderId', '==', firebaseUser.uid),
        where('status', 'in', ['completed', 'cancelled']),
        orderBy('createdAt', 'desc')
      );
      unsubscribers.push(onSnapshot(historyRidesQuery, (snapshot) => {
        setRiderRideHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RideRequest)));
      }, (error) => { console.error("Error fetching rider history:", error); toast({title: "Error", description: "Could not fetch ride history.", variant: "destructive"}); }));
    } else if (userData.role === 'driver') {
      if (isDriverOnline) {
        const requestsQuery = query(
          collection(db, 'rides'),
          where('status', '==', 'pending'),
          orderBy('createdAt', 'asc')
        );
        unsubscribers.push(onSnapshot(requestsQuery, (snapshot) => {
          setIncomingRideRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RideRequest)));
        }, (error) => { console.error("Error fetching incoming requests:", error); toast({title: "Error", description: "Could not fetch incoming requests.", variant: "destructive"}); }));
      } else {
        setIncomingRideRequests([]);
      }

      const activeDriverRideQuery = query(
        collection(db, 'rides'),
        where('driverId', '==', firebaseUser.uid),
        where('status', 'in', ['accepted', 'in_progress'])
      );
      unsubscribers.push(onSnapshot(activeDriverRideQuery, (snapshot) => {
        if (!snapshot.empty) {
          setActiveDriverRide({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as RideRequest);
        } else {
          setActiveDriverRide(null);
        }
      }, (error) => { console.error("Error fetching active driver ride:", error); toast({title: "Error", description: "Could not fetch active ride.", variant: "destructive"}); }));
      
       const driverHistoryQuery = query(
        collection(db, 'rides'),
        where('driverId', '==', firebaseUser.uid),
        where('status', 'in', ['completed', 'cancelled']),
        orderBy('createdAt', 'desc')
      );
      unsubscribers.push(onSnapshot(driverHistoryQuery, (snapshot) => {
        setDriverTripHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RideRequest)));
      }, (error) => { console.error("Error fetching driver history:", error); toast({title: "Error", description: "Could not fetch trip history.", variant: "destructive"}); }));
    }
    setIsLoadingData(false); // Initial data load/listener setup is complete
    return () => unsubscribers.forEach(unsub => unsub());
  }, [clientMounted, firebaseUser, userData, isDriverOnline, toast, isLoadingData]);


  const handleRequestRide = async () => {
    if (userData?.uid === 'dummy-admin-id') {
      toast({ title: "Dummy Admin Action", description: "Ride request simulated (no actual Firebase call).", variant: "default" });
      let estimatedPrice;
      switch (rideType) {
        case 'xl': estimatedPrice = Math.floor(Math.random() * 20) + 20; break;
        case 'premium': estimatedPrice = Math.floor(Math.random() * 30) + 30; break;
        default: estimatedPrice = Math.floor(Math.random() * 15) + 10; break;
      }
      const newRide: RideRequest = {
        id: `dummy-ride-${Date.now()}`,
        riderId: 'dummy-admin-id',
        riderName: userData.displayName,
        origin,
        destination,
        rideType,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
        price: estimatedPrice,
      };
      setActiveRiderRides(prev => [newRide, ...prev]);
      setOrigin(''); setDestination('');
      return;
    }
    if (!db || !firebaseUser || !userData || !origin || !destination) {
      toast({ title: "Missing Information", description: "Please fill in origin and destination.", variant: "destructive" });
      return;
    }
    setIsLoadingData(true);
    
    let estimatedPrice;
    switch (rideType) {
      case 'xl':
        estimatedPrice = Math.floor(Math.random() * 20) + 20; 
        break;
      case 'premium':
        estimatedPrice = Math.floor(Math.random() * 30) + 30; 
        break;
      case 'standard':
      default:
        estimatedPrice = Math.floor(Math.random() * 15) + 10; 
        break;
    }

    try {
      await addDoc(collection(db, 'rides'), {
        riderId: firebaseUser.uid,
        riderName: userData.displayName,
        origin,
        destination,
        rideType,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        price: estimatedPrice, 
      });
      toast({ title: "Ride Requested", description: "Searching for available drivers." });
      setOrigin('');
      setDestination('');
    } catch (error) {
      console.error("Error requesting ride: ", error);
      toast({ title: "Request Failed", description: "Could not request ride. Please try again.", variant: "destructive" });
    }
    setIsLoadingData(false);
  };

  const handleToggleOnlineStatus = async (online: boolean) => {
    if (userData?.uid === 'dummy-admin-id') {
      setIsDriverOnline(online);
      setUserData(prev => prev ? ({...prev, isOnline: online}) : null);
      toast({ title: `Dummy Admin: Driver Status ${online ? "Online" : "Offline"}`, description: "Status change simulated.", variant: "default" });
      // Simulate empty/populated incoming requests based on status for dummy admin
      if (online) {
        setIncomingRideRequests([
            { id: 'dummy-ride-1', riderId: 'rider-dummy-1', riderName: 'Dummy Rider A', origin: '123 Fake St', destination: '789 Real Ave', rideType: 'standard', status: 'pending', createdAt: new Date(), price: 15, updatedAt: new Date() },
            { id: 'dummy-ride-2', riderId: 'rider-dummy-2', riderName: 'Dummy Rider B', origin: '456 Main St', destination: '101 Alt Rd', rideType: 'xl', status: 'pending', createdAt: new Date(Date.now() - 3600000), price: 25, updatedAt: new Date(Date.now() - 3600000) },
        ]);
      } else {
        setIncomingRideRequests([]);
      }
      return;
    }
    if (!db || !firebaseUser) return;
    setIsLoadingData(true);
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    try {
      await updateDoc(userDocRef, { isOnline: online });
      setIsDriverOnline(online); // State update will trigger re-evaluation of listeners in useEffect
      toast({ title: `Driver Status: ${online ? "Online" : "Offline"}`, description: online ? "You are now receiving ride requests." : "You are no longer receiving requests." });
    } catch (error) {
      console.error("Error updating status: ", error);
      toast({ title: "Status Update Failed", variant: "destructive" });
    }
    setIsLoadingData(false);
  };

  const handleAcceptRide = async (rideId: string) => {
     if (userData?.uid === 'dummy-admin-id' && userData.role === 'driver') {
        const requestToMove = incomingRideRequests.find(r => r.id === rideId);
        if(requestToMove && !activeDriverRide) { 
            toast({ title: "Dummy Admin Action", description: `Simulated accepting ride ${rideId}.`, variant: "default" });
            setActiveDriverRide({...requestToMove, status: 'accepted', driverId: 'dummy-admin-id', driverName: userData.displayName, updatedAt: new Date()});
            setIncomingRideRequests(prev => prev.filter(r => r.id !== rideId));
        } else if (activeDriverRide) {
            toast({ title: "Dummy Admin Info", description: `You already have an active ride. Complete or cancel it first.`, variant: "default" });
        } else {
            toast({ title: "Dummy Admin Info", description: `Ride ${rideId} not found or cannot be accepted.`, variant: "default" });
        }
        return;
     }
     if (!db || !firebaseUser || !userData) return;
     setIsLoadingData(true);
     const rideDocRef = doc(db, 'rides', rideId);
     try {
       await updateDoc(rideDocRef, { 
         status: 'accepted',
         driverId: firebaseUser.uid,
         driverName: userData.displayName,
         updatedAt: serverTimestamp()
        });
       toast({ title: "Ride Accepted", description: "You can now see the ride in 'My Current Ride'." });
       // State for activeDriverRide and incomingRideRequests will update via listeners
     } catch (error) {
       console.error("Error accepting ride: ", error);
       toast({ title: "Accept Failed", variant: "destructive" });
     }
     setIsLoadingData(false);
  };

  const handleUpdateRideStatus = async (rideId: string, newStatus: 'in_progress' | 'completed' | 'cancelled') => {
    if (userData?.uid === 'dummy-admin-id') {
        toast({ title: "Dummy Admin Action", description: `Simulated updating ride ${rideId} to ${newStatus}.`, variant: "default" });

        if (userData.role === 'driver') { // Dummy Driver
            if (activeDriverRide && activeDriverRide.id === rideId) {
                const updatedRide = {...activeDriverRide, status: newStatus, updatedAt: new Date()};
                if (newStatus === 'completed' || newStatus === 'cancelled') {
                    setDriverTripHistory(prev => [updatedRide, ...prev]);
                    setActiveDriverRide(null);
                } else { // 'in_progress'
                    setActiveDriverRide(updatedRide);
                }
            }
        } else if (userData.role === 'rider') { // Dummy Rider
            const rideToUpdateIndex = activeRiderRides.findIndex(r => r.id === rideId);
            if (rideToUpdateIndex !== -1) {
                const rideToUpdate = activeRiderRides[rideToUpdateIndex];
                const updatedRide = {...rideToUpdate, status: newStatus, updatedAt: new Date()};
                 if (newStatus === 'cancelled') { 
                    setRiderRideHistory(prev => [updatedRide, ...prev]); // Add to history
                    setActiveRiderRides(prevRides => prevRides.filter(r => r.id !== rideId)); // Remove from active
                } 
                // Riders don't typically set 'in_progress' or 'completed' themselves,
                // but if they could, this would be the logic:
                // else if (newStatus === 'in_progress') {
                //     const newActiveRides = [...activeRiderRides];
                //     newActiveRides[rideToUpdateIndex] = updatedRide;
                //     setActiveRiderRides(newActiveRides);
                // } else if (newStatus === 'completed') {
                //     setRiderRideHistory(prev => [updatedRide, ...prev]);
                //     setActiveRiderRides(prevRides => prevRides.filter(r => r.id !== rideId));
                // }
            }
        }
        return;
    }
    if (!db) return;
    setIsLoadingData(true);
    const rideDocRef = doc(db, 'rides', rideId);
    try {
      await updateDoc(rideDocRef, { status: newStatus, updatedAt: serverTimestamp() });
      toast({ title: "Ride Updated", description: `Ride status changed to ${newStatus.replace('_', ' ')}.` });
      // Real data updates will flow through Firestore listeners
    } catch (error) {
      console.error("Error updating ride status: ", error);
      toast({ title: "Update Failed", variant: "destructive" });
    }
    setIsLoadingData(false);
  };

  const renderPageSkeletons = () => (
    <div className="container mx-auto p-4 md:p-8">
      <Skeleton className="h-10 w-1/2 mb-2" />
      <Skeleton className="h-6 w-3/4 mb-8" />
      <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-24 w-full" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-10 w-1/3" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );

  if (!clientMounted || isLoadingUser) {
    return renderPageSkeletons();
  }
  
  if (!isFirebaseConfigured && userData?.uid !== 'dummy-admin-id') {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center h-full p-4">
        <FirebaseNotConfiguredCard featureName="Dashboard" />
      </div>
    );
  }

  if (!userData) { 
     return renderPageSkeletons(); 
  }

  const RiderView = () => (
    <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center"><CarFront className="mr-2 h-5 w-5 text-primary" /> Request a Ride</CardTitle>
          <CardDescription>Find a ride to your destination quickly.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="origin">Origin</Label>
            <Input id="origin" placeholder="Enter pickup location" value={origin} onChange={(e) => setOrigin(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="destination">Destination</Label>
            <Input id="destination" placeholder="Enter drop-off location" value={destination} onChange={(e) => setDestination(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="rideType">Ride Type</Label>
            <Select value={rideType} onValueChange={setRideType}>
              <SelectTrigger id="rideType">
                <SelectValue placeholder="Select ride type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">Standard (Sedan)</SelectItem>
                <SelectItem value="xl">XL (SUV/Van)</SelectItem>
                <SelectItem value="premium">Premium (Luxury)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleRequestRide} className="w-full" isLoading={isLoadingData} disabled={isLoadingData}>Request Ride</Button>
        </CardFooter>
      </Card>

      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center"><ListOrdered className="mr-2 h-5 w-5 text-primary" />My Active Rides</CardTitle>
        </CardHeader>
        <CardContent className="min-h-[10rem]">
          {(isLoadingData && activeRiderRides.length === 0 && userData.uid !== 'dummy-admin-id') && (
            <div className="space-y-3">
              {[...Array(1)].map((_, i) => (
                <Card key={`active-skel-${i}`}>
                  <CardHeader>
                    <Skeleton className="h-5 w-3/4 mb-1" />
                    <Skeleton className="h-4 w-1/2 mt-1 mb-1" />
                    <Skeleton className="h-3 w-2/3 mt-1" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-1/3" />
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-8 w-20" />
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
          {!isLoadingData && activeRiderRides.length === 0 && <div className="h-full flex items-center justify-center text-muted-foreground">No active rides.</div>}
          {!isLoadingData && activeRiderRides.map(ride => (
            <Card key={ride.id} className="mb-4">
              <CardHeader>
                <CardTitle className="text-base">To: {ride.destination}</CardTitle>
                <CardDescription>
                  From: {ride.origin} - Status: {ride.status.replace('_', ' ')} <br />
                  Requested: {formatRideTimestamp(ride.createdAt)} <br/>
                  Est. Price: ${ride.price || 'N/A'}
                </CardDescription>
              </CardHeader>
              {ride.driverName && <CardContent><p className="text-sm">Driver: {ride.driverName}</p></CardContent>}
              {(ride.status === 'pending' || ride.status === 'accepted' || ride.status === 'in_progress') && 
                <CardFooter>
                  <Button variant="destructive" size="sm" onClick={() => handleUpdateRideStatus(ride.id, 'cancelled')} disabled={isLoadingData}>Cancel Request</Button>
                </CardFooter>
              }
            </Card>
          ))}
        </CardContent>
      </Card>
      
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center"><History className="mr-2 h-5 w-5 text-primary" />My Ride History</CardTitle>
        </CardHeader>
        <CardContent className="min-h-[10rem]">
          {(isLoadingData && riderRideHistory.length === 0 && userData.uid !== 'dummy-admin-id') && (
            <div className="space-y-2">
              {[...Array(2)].map((_, i) => (
                <Card key={`history-skel-${i}`}>
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <Skeleton className="h-5 w-40 mb-1" />
                        <Skeleton className="h-4 w-60 mb-1" />
                        <Skeleton className="h-3 w-48 mt-1" />
                      </div>
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {!isLoadingData && riderRideHistory.length === 0 && <div className="h-full flex items-center justify-center text-muted-foreground">No past rides.</div>}
          {!isLoadingData && riderRideHistory.map(ride => (
             <Card key={ride.id} className="mb-2">
              <CardContent className="pt-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">To: {ride.destination}</p>
                    <p className="text-sm text-muted-foreground">
                      From: {ride.origin} - Est. Price: ${ride.price || 'N/A'} <br />
                      Date: {formatRideTimestamp(ride.createdAt)}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${ride.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {ride.status.replace('_', ' ')}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
       <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center"><CreditCard className="mr-2 h-5 w-5 text-primary" /> Payment Method</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(isLoadingData && !userData?.paymentMethod && userData.uid !== 'dummy-admin-id') && (
            <>
             <Skeleton className="h-5 w-1/2 mb-3" />
             <Skeleton className="h-10 w-full mb-2" />
             <Skeleton className="h-10 w-1/3" />
             <Skeleton className="h-4 w-2/3 mt-1" />
            </>
          )}
          {!isLoadingData && userData?.paymentMethod ? (
            <p>Current: {userData.paymentMethod}</p>
          ) : (
            !isLoadingData && <p className="text-muted-foreground">No payment method on file.</p>
          )}
          {!isLoadingData && (
            <>
              <div>
                <Label htmlFor="new-payment" className="sr-only">New Payment Details</Label>
                <Input id="new-payment" placeholder="Enter new card details (e.g., Visa **** 5678)" disabled />
              </div>
              <Button disabled className="w-full sm:w-auto">Update Payment Method</Button>
              <p className="text-xs text-muted-foreground pt-1">Payment method updates are coming soon.</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const DriverView = () => (
    <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center"><ToggleRight className="mr-2 h-5 w-5 text-primary" />Driver Mode</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center space-x-2">
          <Switch id="driver-online" checked={isDriverOnline} onCheckedChange={handleToggleOnlineStatus} disabled={isLoadingData}/>
          <Label htmlFor="driver-online">{isDriverOnline ? "You are Online" : "You are Offline"}</Label>
        </CardContent>
        <CardFooter>
          <CardDescription>{isDriverOnline ? "You will now receive ride requests." : "Go online to start receiving requests."}</CardDescription>
        </CardFooter>
      </Card>

      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center"><ListOrdered className="mr-2 h-5 w-5 text-primary" />Incoming Ride Requests</CardTitle>
        </CardHeader>
        <CardContent className="min-h-[10rem]">
          {(isLoadingData && isDriverOnline && incomingRideRequests.length === 0 && userData.uid !== 'dummy-admin-id') && (
             <div className="space-y-3">
              {[...Array(1)].map((_, i) => (
                <Card key={`incoming-skel-${i}`}>
                  <CardHeader>
                    <Skeleton className="h-5 w-3/4 mb-1" />
                    <Skeleton className="h-4 w-full mt-1 mb-1" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-1/2 mb-1" />
                     <Skeleton className="h-3 w-5/6 mt-1" />
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-8 w-24" />
                  </CardFooter>
                </Card>
                ))}
            </div>
          )}
          {!isLoadingData && !isDriverOnline && <div className="h-full flex items-center justify-center text-muted-foreground">Go online to see requests.</div>}
          {!isLoadingData && isDriverOnline && incomingRideRequests.length === 0 && <div className="h-full flex items-center justify-center text-muted-foreground">No pending requests.</div>}
          {!isLoadingData && isDriverOnline && incomingRideRequests.map(ride => (
            <Card key={ride.id} className="mb-4">
              <CardHeader>
                <CardTitle className="text-base">New Request!</CardTitle>
                <CardDescription>From: {ride.origin} To: {ride.destination}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm">
                  Rider: {ride.riderName} | Type: {ride.rideType} | Est. Price: ${ride.price || 'N/A'} <br />
                  Requested: {formatRideTimestamp(ride.createdAt)}
                </p>
              </CardContent>
              <CardFooter>
                <Button size="sm" onClick={() => handleAcceptRide(ride.id)} isLoading={isLoadingData} disabled={isLoadingData || !!activeDriverRide}>Accept Ride</Button>
              </CardFooter>
            </Card>
          ))}
        </CardContent>
      </Card>

      {activeDriverRide && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center"><Car className="mr-2 h-5 w-5 text-primary" />My Current Ride</CardTitle>
            <CardDescription>
              Ride from {activeDriverRide.origin} to {activeDriverRide.destination} for {activeDriverRide.riderName}. Price: ${activeDriverRide.price || 'N/A'} <br />
              Requested: {formatRideTimestamp(activeDriverRide.createdAt)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Status: <span className="font-semibold">{activeDriverRide.status.replace('_', ' ')}</span></p>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            {activeDriverRide.status === 'accepted' && 
              <Button className="flex-1" onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'in_progress')} isLoading={isLoadingData} disabled={isLoadingData}>
                <Clock className="mr-2 h-4 w-4"/> Mark as In Progress
              </Button>}
            {activeDriverRide.status === 'in_progress' && 
              <Button className="flex-1" onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'completed')} isLoading={isLoadingData} disabled={isLoadingData}>
                <CheckCircle className="mr-2 h-4 w-4"/>Complete Ride
              </Button>}
            {(activeDriverRide.status === 'accepted' || activeDriverRide.status === 'in_progress') && 
              <Button variant="outline" className="flex-1" onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'cancelled')} isLoading={isLoadingData} disabled={isLoadingData}>
                <XCircle className="mr-2 h-4 w-4"/>Cancel Ride
              </Button>}
          </CardFooter>
        </Card>
      )}
      
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center"><CarFront className="mr-2 h-5 w-5 text-primary" /> My Vehicle Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(isLoadingData && !userData?.vehicleDetails && userData.uid !== 'dummy-admin-id') && (
            <>
              <Skeleton className="h-5 w-3/4 mb-3" /> 
              <Skeleton className="h-10 w-full mb-2" />
              <Skeleton className="h-10 w-1/3" />
              <Skeleton className="h-4 w-1/2 mt-1" />
            </>
          )}
          {!isLoadingData && (
            <>
              {userData?.vehicleDetails ? (
                <p className="mb-2">Current: {userData.vehicleDetails}</p>
              ) : (
                <p className="text-muted-foreground mb-2">No vehicle details on file.</p>
              )}
              <div>
                <Label htmlFor="new-vehicle" className="sr-only">New Vehicle Details</Label>
                <Input id="new-vehicle" placeholder="e.g., Toyota Camry - Red - XYZ123" disabled />
              </div>
              <Button disabled className="w-full sm:w-auto">Update Vehicle Details</Button>
              <p className="text-xs text-muted-foreground pt-1">Vehicle detail updates are coming soon.</p>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center"><History className="mr-2 h-5 w-5 text-primary" />Trip History & Earnings</CardTitle>
        </CardHeader>
        <CardContent className="min-h-[10rem]">
          {(isLoadingData && driverTripHistory.length === 0 && userData.uid !== 'dummy-admin-id') && (
            <div className="space-y-2">
              {[...Array(2)].map((_, i) => (
                 <Card key={`driver-history-skel-${i}`}>
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <Skeleton className="h-5 w-52 mb-1" />
                        <Skeleton className="h-4 w-64 mb-1" />
                         <Skeleton className="h-3 w-48 mt-1" />
                      </div>
                      <Skeleton className="h-5 w-24 rounded-full" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {!isLoadingData && driverTripHistory.length === 0 && <div className="h-full flex items-center justify-center text-muted-foreground">No trip history.</div>}
          {!isLoadingData && driverTripHistory.map(ride => (
            <Card key={ride.id} className="mb-2">
              <CardContent className="pt-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">To: {ride.destination} (Rider: {ride.riderName})</p>
                    <p className="text-sm text-muted-foreground">
                      From: {ride.origin} - Est. Earnings: ${ride.price || 'N/A'} <br />
                      Date: {formatRideTimestamp(ride.createdAt)}
                    </p>
                  </div>
                   <span className={`px-2 py-1 text-xs rounded-full ${ride.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {ride.status.replace('_', ' ')}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center"><Banknote className="mr-2 h-5 w-5 text-primary" /> Payout Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
           {(isLoadingData && (!userData || Object.keys(userData).filter(k => k.toLowerCase().includes('payout') && (userData as any)[k]).length === 0) && userData.uid !== 'dummy-admin-id') && ( 
            <>
             <Skeleton className="h-5 w-3/4 mb-3" />
             <Skeleton className="h-10 w-full mb-2" />
             <Skeleton className="h-10 w-1/3" />
             <Skeleton className="h-4 w-2/3 mt-1" />
            </>
          )}
          {!isLoadingData && (
            <>
              <p className="text-muted-foreground">Current Payout: Bank Account ending in XXXX (Placeholder)</p>
              <div>
                <Label htmlFor="new-payout" className="sr-only">New Payout Details</Label>
                <Input id="new-payout" placeholder="Enter new bank account or payment details" disabled />
              </div>
              <Button disabled className="w-full sm:w-auto">Update Payout Info</Button>
              <p className="text-xs text-muted-foreground pt-1">Payout settings updates are coming soon.</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="container mx-auto p-4 md:p-8 h-full flex flex-col">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Welcome, {userData.displayName}!</h1>
        <p className="text-muted-foreground">Here's your RideShare dashboard.</p>
      </div>
      
      <div className="flex-1">
        {userData.role === 'rider' ? <RiderView /> : <DriverView />}
      </div>
      
    </div>
  );
}
