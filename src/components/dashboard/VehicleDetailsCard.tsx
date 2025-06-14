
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
  const showSkeletons = isLoading && !isDummyAdmin;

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
            <Skeleton className="h-5 w-3/4 mb-3" /> {/* For "Current:" or "No details" text */}
            <Skeleton className="h-10 w-full mb-2" /> {/* For Input field */}
            <Skeleton className="h-10 w-1/3" /> {/* For Button */}
          </>
        ) : (
          <>
            {currentVehicleDetails ? (
              <p className="mb-2">Current: {currentVehicleDetails}</p>
            ) : !isLoading ? ( // Show "No vehicle details" only if not loading and no details exist
              <p className="text-muted-foreground mb-2">No vehicle details on file.</p>
            ) : null}
            
            <div>
              <Label htmlFor="vehicle-details-input">
                {currentVehicleDetails ? "Update Vehicle Information" : "Add Vehicle Information"}
              </Label>
              <Input 
                id="vehicle-details-input" 
                placeholder="e.g., Toyota Camry - Red - XYZ123" 
                value={vehicleInput}
                onChange={(e) => setVehicleInput(e.target.value)}
                disabled={isLoading} // Disable input if overall data is loading
              />
            </div>
            <Button 
              onClick={handleUpdateVehicleDetails} 
              className="w-full sm:w-auto"
              isLoading={isLoading && !vehicleInput && !currentVehicleDetails} // Button's own loading more tied to action or initial empty state load
              disabled={isLoading} // Disable button if overall data is loading
            >
              {currentVehicleDetails ? "Update Vehicle Details" : "Save Vehicle Details"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
