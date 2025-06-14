
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { isFirebaseConfigured, auth, db } from '@/lib/firebase';
import FirebaseNotConfiguredCard from '@/components/FirebaseNotConfiguredCard';
import type { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, onSnapshot, collection, query, where, updateDoc, addDoc, serverTimestamp, orderBy, Timestamp } from 'firebase/firestore';
import { CheckCircle, XCircle, Clock, Car, Settings, UserCog } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import RequestRideCard from '@/components/dashboard/RequestRideCard';
import ActiveRidesCard from '@/components/dashboard/ActiveRidesCard';
import DriverModeCard from '@/components/dashboard/DriverModeCard';
import PaymentMethodCard from '@/components/dashboard/PaymentMethodCard';
import VehicleDetailsCard from '@/components/dashboard/VehicleDetailsCard';
import UserActivityHistoryCard from '@/components/dashboard/UserActivityHistoryCard';
import IncomingRideRequestsCard from '@/components/dashboard/IncomingRideRequestsCard';
import PayoutSettingsCard from '@/components/dashboard/PayoutSettingsCard';
import { 
  DUMMY_ADMIN_STORAGE_KEY, 
  DUMMY_ADMIN_RIDER_EMAIL, 
  DUMMY_ADMIN_DRIVER_EMAIL,
  DUMMY_ADMIN_PASSWORD
} from '@/lib/dev-constants';


interface UserData {
  uid: string;
  email: string | undefined; // Can be undefined if dummy constants are cleared
  displayName: string;
  role: 'rider' | 'driver';
  isOnline?: boolean;
  vehicleDetails?: string;
  paymentMethod?: string;
  payoutDetails?: string;
}

export interface RideRequest {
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
  const [isRequestingRide, setIsRequestingRide] = React.useState(false);
  const [activeRiderRides, setActiveRiderRides] = React.useState<RideRequest[]>([]);
  const [riderRideHistory, setRiderRideHistory] = React.useState<RideRequest[]>([]);
  const [paymentMethodInput, setPaymentMethodInput] = React.useState('');

  const [isDriverOnline, setIsDriverOnline] = React.useState(false);
  const [incomingRideRequests, setIncomingRideRequests] = React.useState<RideRequest[]>([]);
  const [activeDriverRide, setActiveDriverRide] = React.useState<RideRequest | null>(null);
  const [driverTripHistory, setDriverTripHistory] = React.useState<RideRequest[]>([]);
  const [vehicleInput, setVehicleInput] = React.useState('');
  const [payoutSettingsInput, setPayoutSettingsInput] = React.useState('');

  const [isTogglingOnlineStatus, setIsTogglingOnlineStatus] = React.useState(false);
  const [acceptingRideId, setAcceptingRideId] = React.useState<string | null>(null);
  const [updatingRideStatusId, setUpdatingRideStatusId] = React.useState<string | null>(null);


  React.useEffect(() => {
    setClientMounted(true);
  }, []);

  React.useEffect(() => {
    if (!clientMounted) return;

    const simulatedRole = localStorage.getItem(DUMMY_ADMIN_STORAGE_KEY);

    if (simulatedRole && DUMMY_ADMIN_RIDER_EMAIL && DUMMY_ADMIN_DRIVER_EMAIL && DUMMY_ADMIN_PASSWORD) {
      const role = simulatedRole as 'rider' | 'driver';
      const dummyEmail = role === 'rider' ? DUMMY_ADMIN_RIDER_EMAIL : DUMMY_ADMIN_DRIVER_EMAIL;

      const mockUserData: UserData = {
        uid: 'dummy-admin-id',
        email: dummyEmail,
        displayName: `Dummy Admin (${role.charAt(0).toUpperCase() + role.slice(1)})`,
        role: role,
        isOnline: role === 'driver' ? false : undefined,
        vehicleDetails: role === 'driver' ? 'Dummy Vehicle - Sedan 2023' : undefined,
        paymentMethod: role === 'rider' ? 'Visa **** 1234' : undefined,
        payoutDetails: role === 'driver' ? 'Bank: Dummy Bank, Acct: ****0000' : undefined,
      };
      setUserData(mockUserData);
      if (role === 'driver') {
        if (mockUserData.vehicleDetails) setVehicleInput(mockUserData.vehicleDetails);
        if (mockUserData.payoutDetails) setPayoutSettingsInput(mockUserData.payoutDetails);
      }
      if (role === 'rider' && mockUserData.paymentMethod) {
        setPaymentMethodInput(mockUserData.paymentMethod);
      }

      const mockFirebaseUser = {
          uid: 'dummy-admin-id',
          email: dummyEmail,
          displayName: `Dummy Admin (${role.charAt(0).toUpperCase() + role.slice(1)})`,
          emailVerified: true, isAnonymous: false, 
          metadata: {
            creationTime: new Date().toISOString(),
            lastSignInTime: new Date().toISOString(),
          },
          providerData: [], providerId: 'password', refreshToken: '', tenantId: null,
          delete: async () => {}, getIdToken: async () => 'dummy-token',
          getIdTokenResult: async () => ({ token: 'dummy-token' } as any),
          reload: async () => {}, toJSON: () => ({}),
          photoURL: null, phoneNumber: null,
      } as FirebaseUser; // Type assertion is okay for this mock
      setFirebaseUser(mockFirebaseUser);

      if (role === 'driver') {
        setIsDriverOnline(mockUserData.isOnline || false);
        setIncomingRideRequests([
             { id: 'dummy-ride-1', riderId: 'rider-dummy-1', riderName: 'Dummy Rider A', origin: '123 Fake St', destination: '789 Real Ave', rideType: 'standard', status: 'pending', createdAt: new Date(), price: 15, updatedAt: new Date() },
             { id: 'dummy-ride-2', riderId: 'rider-dummy-2', riderName: 'Dummy Rider B', origin: '456 Main St', destination: '101 Alt Rd', rideType: 'xl', status: 'pending', createdAt: new Date(Date.now() - 3600000), price: 25, updatedAt: new Date(Date.now() - 3600000) },
        ]);
        setActiveDriverRide(null);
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
      setIsLoadingData(false); // Dummy data is "loaded"
      return;
    } else if (clientMounted && localStorage.getItem(DUMMY_ADMIN_STORAGE_KEY)) {
        // If DUMMY_ADMIN_STORAGE_KEY is present but constants are not (misconfiguration)
        console.warn("Dummy admin key found in localStorage, but dev constants are missing. Clearing dummy admin state.");
        localStorage.removeItem(DUMMY_ADMIN_STORAGE_KEY);
        if (!isFirebaseConfigured || !auth) {
            router.push('/login');
        } else {
            auth.signOut().finally(() => router.push('/login'));
        }
        setIsLoadingUser(false);
        setIsLoadingData(false);
        return; // Prevent further execution in this effect
    }


    if (!isFirebaseConfigured || !auth) {
      // If not using dummy admin and Firebase is not configured, redirect to login.
      // The login page will show FirebaseNotConfiguredCard.
      if (clientMounted && !localStorage.getItem(DUMMY_ADMIN_STORAGE_KEY)) {
          router.push('/login');
      }
      setIsLoadingUser(false);
      setIsLoadingData(false);
      return;
    }

    const unsubscribeAuth = auth.onAuthStateChanged(async (user) => {
      setIsLoadingUser(true);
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
              if (fetchedUserData.vehicleDetails) setVehicleInput(fetchedUserData.vehicleDetails);
              if (fetchedUserData.payoutDetails) setPayoutSettingsInput(fetchedUserData.payoutDetails);
            } else if (fetchedUserData.role === 'rider') {
              if (fetchedUserData.paymentMethod) setPaymentMethodInput(fetchedUserData.paymentMethod);
            }
          } else {
            toast({ title: "Error", description: "User data not found. Please try logging out and in again.", variant: "destructive" });
            if (auth) auth.signOut(); // No need to await, just fire and forget
          }
        }
      } else {
        setFirebaseUser(null);
        setUserData(null);
        router.push('/login');
      }
      setIsLoadingUser(false);
    });
    return () => unsubscribeAuth();
  }, [clientMounted]); // router and toast are stable, no need to add them as deps for this initial setup

  React.useEffect(() => {
    if (!clientMounted) return;

    // If using dummy admin, data is already "loaded" or mocked, skip Firestore listeners
    if (userData?.uid === 'dummy-admin-id') {
      setIsLoadingData(false);
      return;
    }

    if (!db || !auth || !firebaseUser || !userData) {
      // If not dummy admin, and essential Firebase objects/data are missing, don't proceed
      setIsLoadingData(false); // No data to load
      return;
    }

    setIsLoadingData(true);
    const unsubscribers: (() => void)[] = [];
    const promises: Promise<void>[] = [];

    if (userData.role === 'rider') {
      // Active Rider Rides
      promises.push(new Promise<void>((resolve) => {
        const activeRidesQuery = query(
          collection(db, 'rides'),
          where('riderId', '==', firebaseUser.uid),
          where('status', 'in', ['pending', 'accepted', 'in_progress']),
          orderBy('createdAt', 'desc')
        );
        const unsubscribe = onSnapshot(activeRidesQuery, (snapshot) => {
          setActiveRiderRides(snapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as RideRequest)));
          resolve();
        }, (error) => {
          console.error("Error fetching active rider rides:", error);
          toast({title: "Error", description: "Could not fetch active rides.", variant: "destructive"});
          setActiveRiderRides([]); // Clear on error
          resolve(); // Resolve even on error to not block Promise.allSettled
        });
        unsubscribers.push(unsubscribe);
      }));

      // Rider Ride History
      promises.push(new Promise<void>((resolve) => {
        const historyRidesQuery = query(
          collection(db, 'rides'),
          where('riderId', '==', firebaseUser.uid),
          where('status', 'in', ['completed', 'cancelled']),
          orderBy('createdAt', 'desc')
        );
        const unsubscribe = onSnapshot(historyRidesQuery, (snapshot) => {
          setRiderRideHistory(snapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as RideRequest)));
          resolve();
        }, (error) => {
          console.error("Error fetching rider history:", error);
          toast({title: "Error", description: "Could not fetch ride history.", variant: "destructive"});
          setRiderRideHistory([]);
          resolve();
        });
        unsubscribers.push(unsubscribe);
      }));

    } else if (userData.role === 'driver') {
      // Incoming Ride Requests (only if driver is online)
      if (isDriverOnline) {
        promises.push(new Promise<void>((resolve) => {
          const requestsQuery = query(
            collection(db, 'rides'),
            where('status', '==', 'pending'),
            orderBy('createdAt', 'asc') // Oldest requests first
          );
          const unsubscribe = onSnapshot(requestsQuery, (snapshot) => {
            setIncomingRideRequests(snapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as RideRequest)));
            resolve();
          }, (error) => {
            console.error("Error fetching incoming requests:", error);
            toast({title: "Error", description: "Could not fetch incoming requests.", variant: "destructive"});
            setIncomingRideRequests([]);
            resolve();
          });
          unsubscribers.push(unsubscribe);
        }));
      } else {
        setIncomingRideRequests([]); // Clear requests if driver goes offline
      }

      // Active Driver Ride
      promises.push(new Promise<void>((resolve) => {
        const activeDriverRideQuery = query(
          collection(db, 'rides'),
          where('driverId', '==', firebaseUser.uid),
          where('status', 'in', ['accepted', 'in_progress'])
          // No orderBy needed as a driver should only have one such ride
        );
        const unsubscribe = onSnapshot(activeDriverRideQuery, (snapshot) => {
          if (!snapshot.empty) {
            setActiveDriverRide({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as RideRequest);
          } else {
            setActiveDriverRide(null);
          }
          resolve();
        }, (error) => {
          console.error("Error fetching active driver ride:", error);
          toast({title: "Error", description: "Could not fetch active ride.", variant: "destructive"});
          setActiveDriverRide(null);
          resolve();
        });
        unsubscribers.push(unsubscribe);
      }));

      // Driver Trip History
      promises.push(new Promise<void>((resolve) => {
         const driverHistoryQuery = query(
          collection(db, 'rides'),
          where('driverId', '==', firebaseUser.uid),
          where('status', 'in', ['completed', 'cancelled']),
          orderBy('createdAt', 'desc')
        );
        const unsubscribe = onSnapshot(driverHistoryQuery, (snapshot) => {
          setDriverTripHistory(snapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as RideRequest)));
          resolve();
        }, (error) => {
          console.error("Error fetching driver history:", error);
          toast({title: "Error", description: "Could not fetch trip history.", variant: "destructive"});
          setDriverTripHistory([]);
          resolve();
        });
        unsubscribers.push(unsubscribe);
      }));
    }

    // Only proceed if there are actual listeners to set up
    if (promises.length > 0) {
        Promise.allSettled(promises).then(() => {
          setIsLoadingData(false);
        });
    } else {
        // If no listeners were set up (e.g. driver offline, no specific data needed yet)
        setIsLoadingData(false);
    }


    return () => unsubscribers.forEach(unsub => unsub());
  }, [clientMounted, firebaseUser, userData, isDriverOnline, toast]); // toast is stable


  const handleRequestRide = async () => {
    setIsRequestingRide(true);
    try {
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
    } finally {
      setIsRequestingRide(false);
    }
  };

  const handleToggleOnlineStatus = async (online: boolean) => {
    setIsTogglingOnlineStatus(true);
    try {
      if (userData?.uid === 'dummy-admin-id') {
        setIsDriverOnline(online);
        setUserData(prev => prev ? ({...prev, isOnline: online}) : null);
        toast({ title: `Dummy Admin: Driver Status ${online ? "Online" : "Offline"}`, description: "Status change simulated.", variant: "default" });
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
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      await updateDoc(userDocRef, { isOnline: online });
      setIsDriverOnline(online); 
      toast({ title: `Driver Status: ${online ? "Online" : "Offline"}`, description: online ? "You are now receiving ride requests." : "You are no longer receiving requests." });
    } catch (error) {
      console.error("Error updating status: ", error);
      toast({ title: "Status Update Failed", variant: "destructive" });
    } finally {
      setIsTogglingOnlineStatus(false);
    }
  };

  const handleAcceptRide = async (rideId: string) => {
    setAcceptingRideId(rideId);
     try {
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
        const rideDocRef = doc(db, 'rides', rideId);
        await updateDoc(rideDocRef, {
            status: 'accepted',
            driverId: firebaseUser.uid,
            driverName: userData.displayName,
            updatedAt: serverTimestamp()
            });
        toast({ title: "Ride Accepted", description: "You can now see the ride in 'My Current Ride'." });
     } catch (error) {
       console.error("Error accepting ride: ", error);
       toast({ title: "Accept Failed", variant: "destructive" });
     } finally {
        setAcceptingRideId(null);
     }
  };

  const handleUpdateRideStatus = async (rideId: string, newStatus: 'in_progress' | 'completed' | 'cancelled') => {
    setUpdatingRideStatusId(rideId);
    try {
      if (userData?.uid === 'dummy-admin-id') {
          toast({ title: "Dummy Admin Action", description: `Simulated updating ride ${rideId} to ${newStatus}.`, variant: "default" });
          if (userData.role === 'driver') {
              if (activeDriverRide && activeDriverRide.id === rideId) {
                  const updatedRide = {...activeDriverRide, status: newStatus, updatedAt: new Date()};
                  if (newStatus === 'completed' || newStatus === 'cancelled') {
                      setDriverTripHistory(prev => [updatedRide, ...prev]);
                      setActiveDriverRide(null);
                  } else {
                      setActiveDriverRide(updatedRide);
                  }
              }
          } else if (userData.role === 'rider') {
              const rideToUpdateIndex = activeRiderRides.findIndex(r => r.id === rideId);
              if (rideToUpdateIndex !== -1) {
                  const rideToUpdate = activeRiderRides[rideToUpdateIndex];
                  const updatedRide = {...rideToUpdate, status: newStatus, updatedAt: new Date()};
                  if (newStatus === 'cancelled') { 
                      setRiderRideHistory(prev => [updatedRide, ...prev]);
                      setActiveRiderRides(prevRides => prevRides.filter(r => r.id !== rideId));
                  } else if (newStatus === 'in_progress'){ 
                      setActiveRiderRides(prevRides => prevRides.map(r => r.id === rideId ? updatedRide : r));
                  } else if (newStatus === 'completed') { 
                       setRiderRideHistory(prev => [updatedRide, ...prev]);
                       setActiveRiderRides(prevRides => prevRides.filter(r => r.id !== rideId));
                  }
              }
          }
          return;
      }
      if (!db) return;
      const rideDocRef = doc(db, 'rides', rideId);
      await updateDoc(rideDocRef, { status: newStatus, updatedAt: serverTimestamp() });
      toast({ title: "Ride Updated", description: `Ride status changed to ${newStatus.replace('_', ' ')}.` });
    } catch (error) {
      console.error("Error updating ride status: ", error);
      toast({ title: "Update Failed", variant: "destructive" });
    } finally {
      setUpdatingRideStatusId(null);
    }
  };

  const handleUpdateVehicleDetails = async () => {
    if (userData?.uid === 'dummy-admin-id') {
      setUserData(prev => prev ? ({ ...prev, vehicleDetails: vehicleInput }) : null);
      toast({ title: "Dummy Admin Action", description: "Vehicle details updated locally (simulated).", variant: "default" });
      return;
    }

    if (!db || !firebaseUser) {
      toast({ title: "Error", description: "Cannot update vehicle details. User or database not available.", variant: "destructive" });
      return;
    }

    const userDocRef = doc(db, 'users', firebaseUser.uid);
    try {
      await updateDoc(userDocRef, { vehicleDetails: vehicleInput });
      setUserData(prev => prev ? ({ ...prev, vehicleDetails: vehicleInput }) : null);
      toast({ title: "Vehicle Details Updated", description: "Your vehicle information has been saved." });
    } catch (error) {
      console.error("Error updating vehicle details:", error);
      toast({ title: "Update Failed", description: "Could not update vehicle details. Please try again.", variant: "destructive" });
    }
  };

  const handleUpdatePaymentMethod = async () => {
    if (userData?.uid === 'dummy-admin-id' && userData.role === 'rider') {
      setUserData(prev => prev ? ({ ...prev, paymentMethod: paymentMethodInput }) : null);
      toast({ title: "Dummy Admin Action", description: "Payment method updated locally (simulated).", variant: "default" });
      return;
    }

    if (!db || !firebaseUser || userData?.role !== 'rider') {
      toast({ title: "Error", description: "Cannot update payment method. User, database not available, or invalid role.", variant: "destructive" });
      return;
    }

    const userDocRef = doc(db, 'users', firebaseUser.uid);
    try {
      await updateDoc(userDocRef, { paymentMethod: paymentMethodInput });
      setUserData(prev => prev ? ({ ...prev, paymentMethod: paymentMethodInput }) : null);
      toast({ title: "Payment Method Updated", description: "Your payment information has been saved." });
    } catch (error) {
      console.error("Error updating payment method:", error);
      toast({ title: "Update Failed", description: "Could not update payment method. Please try again.", variant: "destructive" });
    }
  };

  const handleUpdatePayoutSettings = async () => {
    if (userData?.uid === 'dummy-admin-id' && userData.role === 'driver') {
      setUserData(prev => prev ? ({ ...prev, payoutDetails: payoutSettingsInput }) : null);
      toast({ title: "Dummy Admin Action", description: "Payout settings updated locally (simulated).", variant: "default" });
      return;
    }

    if (!db || !firebaseUser || userData?.role !== 'driver') {
      toast({ title: "Error", description: "Cannot update payout settings. User, database not available, or invalid role.", variant: "destructive" });
      return;
    }

    const userDocRef = doc(db, 'users', firebaseUser.uid);
    try {
      await updateDoc(userDocRef, { payoutDetails: payoutSettingsInput });
      setUserData(prev => prev ? ({ ...prev, payoutDetails: payoutSettingsInput }) : null);
      toast({ title: "Payout Settings Updated", description: "Your payout information has been saved." });
    } catch (error) {
      console.error("Error updating payout settings:", error);
      toast({ title: "Update Failed", description: "Could not update payout settings. Please try again.", variant: "destructive" });
    }
  };

  const handleSwitchDummyRole = (newRole: 'rider' | 'driver') => {
    if (clientMounted) {
      localStorage.setItem(DUMMY_ADMIN_STORAGE_KEY, newRole);
      window.location.reload();
    }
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
     return renderPageSkeletons(); // Should be caught by auth listener redirection or dummy admin setup
  }

  const DummyAdminControlsCard = () => (
    <Card className="md:col-span-2 mb-6 bg-orange-50 border-orange-200">
      <CardHeader>
        <CardTitle className="flex items-center text-orange-700">
          <Settings className="mr-2 h-5 w-5" /> Dummy Admin Controls
        </CardTitle>
        <CardDescription className="text-orange-600">
          Switch between dummy user roles for development.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
        <Button
          onClick={() => handleSwitchDummyRole('rider')}
          disabled={userData.role === 'rider'}
          variant="outline"
          className="flex-1 border-orange-400 text-orange-700 hover:bg-orange-100 hover:text-orange-800 disabled:border-orange-200 disabled:text-orange-400"
        >
          <UserCog className="mr-2 h-4 w-4" /> Switch to Rider View
        </Button>
        <Button
          onClick={() => handleSwitchDummyRole('driver')}
          disabled={userData.role === 'driver'}
          variant="outline"
          className="flex-1 border-orange-400 text-orange-700 hover:bg-orange-100 hover:text-orange-800 disabled:border-orange-200 disabled:text-orange-400"
        >
          <UserCog className="mr-2 h-4 w-4" /> Switch to Driver View
        </Button>
      </CardContent>
    </Card>
  );


  const RiderView = () => (
    <>
      {userData.uid === 'dummy-admin-id' && <DummyAdminControlsCard />}
      <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
        <RequestRideCard
          origin={origin}
          setOrigin={setOrigin}
          destination={destination}
          setDestination={setDestination}
          rideType={rideType}
          setRideType={setRideType}
          handleRequestRide={handleRequestRide}
          formDisabled={isLoadingData || isRequestingRide}
          isSubmittingRequest={isRequestingRide}
        />

        <ActiveRidesCard
          activeRides={activeRiderRides}
          isLoading={isLoadingData}
          isDummyAdmin={userData.uid === 'dummy-admin-id'}
          handleCancelRide={(rideId) => handleUpdateRideStatus(rideId, 'cancelled')}
          formatRideTimestamp={formatRideTimestamp}
          processingRideActionId={updatingRideStatusId}
        />

        <UserActivityHistoryCard
          historyItems={riderRideHistory}
          isLoading={isLoadingData}
          isDummyAdmin={userData.uid === 'dummy-admin-id'}
          formatRideTimestamp={formatRideTimestamp}
          cardTitle="My Ride History"
          emptyStateText="No past rides."
          userRoleForContext="rider"
        />

        <PaymentMethodCard
          paymentMethodInput={paymentMethodInput}
          setPaymentMethodInput={setPaymentMethodInput}
          handleUpdatePaymentMethod={handleUpdatePaymentMethod}
          currentPaymentMethod={userData?.paymentMethod}
          isLoading={isLoadingData}
          isDummyAdmin={userData.uid === 'dummy-admin-id'}
        />
      </div>
    </>
  );

  const DriverView = () => (
    <>
      {userData.uid === 'dummy-admin-id' && <DummyAdminControlsCard />}
      <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
        <DriverModeCard
          isDriverOnline={isDriverOnline}
          handleToggleOnlineStatus={handleToggleOnlineStatus}
          isLoading={isLoadingData || isTogglingOnlineStatus}
          isTogglingOnline={isTogglingOnlineStatus}
        />

        <IncomingRideRequestsCard
          incomingRideRequests={incomingRideRequests}
          isDriverOnline={isDriverOnline}
          isLoading={isLoadingData}
          isDummyAdmin={userData.uid === 'dummy-admin-id'}
          activeDriverRide={activeDriverRide}
          handleAcceptRide={handleAcceptRide}
          formatRideTimestamp={formatRideTimestamp}
          processingAcceptRideId={acceptingRideId}
        />


        {activeDriverRide && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center"><Car className="mr-2 h-5 w-5 text-primary" />My Current Ride</CardTitle>
              <CardDescription>
                Ride from {activeDriverRide.origin} to {activeDriverRide.destination} for {activeDriverRide.riderName}. Est. Fare: ${activeDriverRide.price ?? 'N/A'} <br />
                Requested: {formatRideTimestamp(activeDriverRide.createdAt)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>Status: <span className="font-semibold">{activeDriverRide.status.replace('_', ' ')}</span></p>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              {activeDriverRide.status === 'accepted' &&
                <Button
                  className="flex-1"
                  onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'in_progress')}
                  isLoading={updatingRideStatusId === activeDriverRide.id}
                  disabled={isLoadingData || (updatingRideStatusId !== null && updatingRideStatusId !== activeDriverRide.id)}
                >
                  <Clock className="mr-2 h-4 w-4"/> Mark as In Progress
                </Button>}
              {activeDriverRide.status === 'in_progress' &&
                <Button
                  className="flex-1"
                  onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'completed')}
                  isLoading={updatingRideStatusId === activeDriverRide.id}
                  disabled={isLoadingData || (updatingRideStatusId !== null && updatingRideStatusId !== activeDriverRide.id)}
                >
                  <CheckCircle className="mr-2 h-4 w-4"/>Complete Ride
                </Button>}
              {(activeDriverRide.status === 'accepted' || activeDriverRide.status === 'in_progress') &&
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleUpdateRideStatus(activeDriverRide.id, 'cancelled')}
                  isLoading={updatingRideStatusId === activeDriverRide.id}
                  disabled={isLoadingData || (updatingRideStatusId !== null && updatingRideStatusId !== activeDriverRide.id)}
                >
                  <XCircle className="mr-2 h-4 w-4"/>Cancel Ride
                </Button>}
            </CardFooter>
          </Card>
        )}

        <VehicleDetailsCard
          vehicleInput={vehicleInput}
          setVehicleInput={setVehicleInput}
          handleUpdateVehicleDetails={handleUpdateVehicleDetails}
          currentVehicleDetails={userData?.vehicleDetails}
          isLoading={isLoadingData}
          isDummyAdmin={userData.uid === 'dummy-admin-id'}
        />

        <UserActivityHistoryCard
          historyItems={driverTripHistory}
          isLoading={isLoadingData}
          isDummyAdmin={userData.uid === 'dummy-admin-id'}
          formatRideTimestamp={formatRideTimestamp}
          cardTitle="Trip History & Earnings"
          emptyStateText="No trip history."
          userRoleForContext="driver"
        />

        <PayoutSettingsCard
          payoutSettingsInput={payoutSettingsInput}
          setPayoutSettingsInput={setPayoutSettingsInput}
          handleUpdatePayoutSettings={handleUpdatePayoutSettings}
          currentPayoutDetails={userData?.payoutDetails}
          isLoading={isLoadingData}
          isDummyAdmin={userData.uid === 'dummy-admin-id'}
        />
      </div>
    </>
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
