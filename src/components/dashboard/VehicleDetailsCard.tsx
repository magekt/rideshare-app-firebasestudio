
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
  isLoading: boolean; // Overall data loading for the card/page
  isSubmittingUpdate: boolean; // Specific to this update action
  isDummyAdmin: boolean;
}

export default function VehicleDetailsCard({
  vehicleInput,
  setVehicleInput,
  handleUpdateVehicleDetails,
  currentVehicleDetails,
  isLoading,
  isSubmittingUpdate,
  isDummyAdmin,
}: VehicleDetailsCardProps) {
  const showSkeletons = isLoading && !isDummyAdmin && !currentVehicleDetails && !vehicleInput;

  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CarFront className="mr-2 h-5 w-5 text-primary" /> My Vehicle Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {showSkeletons ? (
          <>
            <Skeleton className="h-5 w-3/4 mb-3" /> 
            <Skeleton className="h-10 w-full mb-2" /> 
            <Skeleton className="h-10 w-1/3" /> 
          </>
        ) : (
          <>
            {currentVehicleDetails && !isLoading ? (
              <p className="mb-2">Current: {currentVehicleDetails}</p>
            ) : !isLoading && !currentVehicleDetails ? ( 
              <p className="text-muted-foreground mb-2">No vehicle details on file.</p>
            ) : null}
            {isLoading && !isDummyAdmin && currentVehicleDetails && <Skeleton className="h-5 w-3/4 mb-3" />}
            
            <div>
              <Label htmlFor="vehicle-details-input">
                {currentVehicleDetails ? "Update Vehicle Information" : "Add Vehicle Information"}
              </Label>
              <Input 
                id="vehicle-details-input" 
                placeholder="e.g., Toyota Camry - Red - XYZ123" 
                value={vehicleInput}
                onChange={(e) => setVehicleInput(e.target.value)}
                disabled={isLoading || isSubmittingUpdate} 
              />
            </div>
            <Button 
              onClick={handleUpdateVehicleDetails} 
              className="w-full sm:w-auto"
              isLoading={isSubmittingUpdate} 
              disabled={isLoading || isSubmittingUpdate} 
            >
              {currentVehicleDetails ? "Update Vehicle Details" : "Save Vehicle Details"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

