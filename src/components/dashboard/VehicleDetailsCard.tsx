
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { CarFront } from 'lucide-react';

interface VehicleDetailsCardProps {
  vehicleInput: string;
  setVehicleInput: (value: string) => void;
  handleUpdateVehicleDetails: () => Promise<void>;
  currentVehicleDetails?: string;
  isLoading: boolean;
  isDummyAdmin: boolean;
}

export default function VehicleDetailsCard({
  vehicleInput,
  setVehicleInput,
  handleUpdateVehicleDetails,
  currentVehicleDetails,
  isLoading,
  isDummyAdmin,
}: VehicleDetailsCardProps) {
  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CarFront className="mr-2 h-5 w-5 text-primary" /> My Vehicle Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading && !currentVehicleDetails && !vehicleInput && !isDummyAdmin ? (
          <>
            <Skeleton className="h-5 w-3/4 mb-3" />
            <Skeleton className="h-10 w-full mb-2" />
            <Skeleton className="h-10 w-1/3" />
          </>
        ) : currentVehicleDetails && !vehicleInput && !isLoading ? (
          <p className="mb-2">Current: {currentVehicleDetails}</p>
        ) : (
          (!isDummyAdmin && !currentVehicleDetails && !isLoading && !vehicleInput) && 
          <p className="text-muted-foreground mb-2">No vehicle details on file.</p>
        )}
        {(isDummyAdmin && !currentVehicleDetails && !vehicleInput && !isLoading) && (
          <p className="text-muted-foreground mb-2">No vehicle details on file.</p>
        )}
        {currentVehicleDetails && vehicleInput && !isLoading && currentVehicleDetails !== vehicleInput && (
          <p className="mb-2 text-sm text-muted-foreground">Current: {currentVehicleDetails}</p>
        )}
        
        <div>
          <Label htmlFor="vehicle-details-input">Vehicle Information</Label>
          <Input 
            id="vehicle-details-input" 
            placeholder="e.g., Toyota Camry - Red - XYZ123" 
            value={vehicleInput}
            onChange={(e) => setVehicleInput(e.target.value)}
            disabled={isLoading}
          />
        </div>
        <Button 
          onClick={handleUpdateVehicleDetails} 
          className="w-full sm:w-auto"
          isLoading={isLoading}
        >
          Update Vehicle Details
        </Button>
      </CardContent>
    </Card>
  );
}
