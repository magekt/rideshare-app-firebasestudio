
'use client';

import * as React from 'react';
import type { Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { History } from 'lucide-react';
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

interface UserActivityHistoryCardProps {
  historyItems: RideRequest[];
  isLoading: boolean;
  isDummyAdmin: boolean;
  formatRideTimestamp: (timestamp: Timestamp | Date | undefined) => string;
  cardTitle: string;
  emptyStateText: string;
  userRoleForContext: 'rider' | 'driver';
}

export default function UserActivityHistoryCard({
  historyItems,
  isLoading,
  isDummyAdmin,
  formatRideTimestamp,
  cardTitle,
  emptyStateText,
  userRoleForContext,
}: UserActivityHistoryCardProps) {
  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center">
          <History className="mr-2 h-5 w-5 text-primary" />
          {cardTitle}
        </CardTitle>
      </CardHeader>
      <CardContent className="min-h-[10rem]">
        {(isLoading && historyItems.length === 0 && !isDummyAdmin) ? (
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
        ) : !isLoading && historyItems.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            {emptyStateText}
          </div>
        ) : (
          historyItems.length > 0 ? (
            <ScrollArea className="h-[20rem] pr-3">
              {historyItems.map(ride => (
                <Card key={ride.id} className="mb-2">
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold">To: {ride.destination}</p>
                        <p className="text-sm text-muted-foreground">
                          From: {ride.origin}
                          {userRoleForContext === 'rider' && ride.driverName && ` - Driver: ${ride.driverName}`}
                          {userRoleForContext === 'driver' && ` - Rider: ${ride.riderName}`}
                          <br />
                          {userRoleForContext === 'rider' ? `Est. Price: $${ride.price ?? 'N/A'}` : `Est. Earnings: $${ride.price ?? 'N/A'}`}
                          <br />
                          Date: {formatRideTimestamp(ride.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          ride.status === 'completed' ? 'bg-green-100 text-green-700'
                            : ride.status === 'cancelled' ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-700' 
                        }`}
                      >
                        {ride.status.replace('_', ' ')}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </ScrollArea>
          ) : (
             <div className="h-full flex items-center justify-center text-muted-foreground">
                {emptyStateText}
             </div>
          )
        )}
      </CardContent>
    </Card>
  );
}
