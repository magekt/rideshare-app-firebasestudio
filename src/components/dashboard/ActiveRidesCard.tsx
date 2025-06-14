
'use client';

import * as React from 'react';
import type { Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ListOrdered } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

// Defines the structure for a ride request object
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

interface ActiveRidesCardProps {
  activeRides: RideRequest[];
  isLoading: boolean; 
  isDummyAdmin: boolean;
  handleCancelRide: (rideId: string) => void;
  formatRideTimestamp: (timestamp: Timestamp | Date | undefined) => string;
  processingRideActionId: string | null;
}

export default function ActiveRidesCard({
  activeRides,
  isLoading,
  isDummyAdmin,
  handleCancelRide,
  formatRideTimestamp,
  processingRideActionId,
}: ActiveRidesCardProps) {
  return (
    <Card className="md:col-span-1">
      <CardHeader>
        <CardTitle className="flex items-center">
          <ListOrdered className="mr-2 h-5 w-5 text-primary" />
          My Active Rides
        </CardTitle>
      </CardHeader>
      <CardContent className="min-h-[10rem]">
        {(isLoading && !isDummyAdmin) ? (
          <div className="space-y-3">
            {[...Array(1)].map((_, i) => (
              <Card key={`active-skel-${i}`}>
                <CardHeader>
                  <Skeleton className="h-5 w-3/4 mb-1" />
                  <Skeleton className="h-4 w-1/2 mt-1 mb-1" />
                  <Skeleton className="h-3 w-2/3 mt-1" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-3 w-1/3 mt-1 mb-1" />
                  <Skeleton className="h-4 w-1/3" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-8 w-20" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (!isLoading && activeRides.length === 0) ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            No active rides.
          </div>
        ) : (
          <ScrollArea className="h-[20rem] pr-3">
            {activeRides.map(ride => (
              <Card key={ride.id} className="mb-4">
                <CardHeader>
                  <CardTitle className="text-base">To: {ride.destination}</CardTitle>
                  <CardDescription>
                    From: {ride.origin} - Status: {ride.status.replace('_', ' ')} <br />
                    Requested: {formatRideTimestamp(ride.createdAt)} <br />
                    Est. Price: ${ride.price ?? 'N/A'}
                  </CardDescription>
                </CardHeader>
                {ride.driverName && (
                  <CardContent>
                    <p className="text-sm">Driver: {ride.driverName}</p>
                  </CardContent>
                )}
                {(ride.status === 'pending' || ride.status === 'accepted' || ride.status === 'in_progress') && (
                  <CardFooter>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleCancelRide(ride.id)}
                      isLoading={processingRideActionId === ride.id}
                      disabled={isLoading || (processingRideActionId !== null && processingRideActionId !== ride.id)}
                    >
                      Cancel Request
                    </Button>
                  </CardFooter>
                )}
              </Card>
            ))}
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
