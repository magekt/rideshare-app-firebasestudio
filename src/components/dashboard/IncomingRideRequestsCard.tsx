
'use client';

import * as React from 'react';
import type { Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ListOrdered, Info } from 'lucide-react'; // Added Info icon
import type { RideRequest } from '@/app/(app)/dashboard/page';
import { ScrollArea } from '@/components/ui/scroll-area';

interface IncomingRideRequestsCardProps {
  incomingRideRequests: RideRequest[];
  isDriverOnline: boolean;
  isLoading: boolean;
  isDummyAdmin: boolean;
  activeDriverRide: RideRequest | null;
  handleAcceptRide: (rideId: string) => void;
  formatRideTimestamp: (timestamp: Timestamp | Date | undefined) => string;
}

export default function IncomingRideRequestsCard({
  incomingRideRequests,
  isDriverOnline,
  isLoading,
  isDummyAdmin,
  activeDriverRide,
  handleAcceptRide,
  formatRideTimestamp,
}: IncomingRideRequestsCardProps) {
  return (
    <Card className="md:col-span-1">
      <CardHeader>
        <CardTitle className="flex items-center">
          <ListOrdered className="mr-2 h-5 w-5 text-primary" />
          Incoming Ride Requests
        </CardTitle>
      </CardHeader>
      <CardContent className="min-h-[10rem]">
        {activeDriverRide && isDriverOnline && (
          <div className="mb-4 p-3 rounded-md border border-primary bg-primary/10 text-primary text-sm flex items-start">
            <Info className="mr-2 h-4 w-4 flex-shrink-0 mt-0.5" />
            <p>You currently have an active ride. Please complete or cancel it before accepting new requests.</p>
          </div>
        )}

        {(isLoading && isDriverOnline && incomingRideRequests.length === 0 && !isDummyAdmin) ? (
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
        ) : !isLoading && !isDriverOnline ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            Go online to see requests.
          </div>
        ) : !isLoading && isDriverOnline && incomingRideRequests.length === 0 && !activeDriverRide ? (
          // Show "No pending requests" only if there isn't an active ride message already explaining the situation
          <div className="h-full flex items-center justify-center text-muted-foreground">
            No pending requests.
          </div>
        ) : (
           isDriverOnline && incomingRideRequests.length > 0 ? (
            <ScrollArea className="h-[20rem] pr-3">
              {incomingRideRequests.map(ride => (
                <Card key={ride.id} className="mb-4">
                  <CardHeader>
                    <CardTitle className="text-base">New Request!</CardTitle>
                    <CardDescription>From: {ride.origin} To: {ride.destination}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">
                      Rider: {ride.riderName} | Type: {ride.rideType} | Est. Price: ${ride.price ?? 'N/A'} <br />
                      Requested: {formatRideTimestamp(ride.createdAt)}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button
                      size="sm"
                      onClick={() => handleAcceptRide(ride.id)}
                      isLoading={isLoading && !!activeDriverRide} // Only show button loading if accepting a ride
                      disabled={!!activeDriverRide || isLoading} // Disable if active ride or general loading
                    >
                      Accept Ride
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </ScrollArea>
          ) : ( 
            // This case handles if driver is online, no incoming requests, but there *is* an active ride
            // The message for active ride is already shown above. If there are no requests, it shows nothing more here.
            // If no active ride and no requests, the "No pending requests" above handles it.
            isDriverOnline && incomingRideRequests.length === 0 && activeDriverRide ? (
              <div className="h-full flex items-center justify-center text-muted-foreground pt-4">
                 (No other pending requests)
              </div>
            ) : null
          )
        )}
      </CardContent>
    </Card>
  );
}

