
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CarFront } from 'lucide-react';

interface RequestRideCardProps {
  origin: string;
  setOrigin: (value: string) => void;
  destination: string;
  setDestination: (value: string) => void;
  rideType: string;
  setRideType: (value: string) => void;
  handleRequestRide: () => void;
  formDisabled: boolean;
  isSubmittingRequest: boolean;
}

export default function RequestRideCard({
  origin,
  setOrigin,
  destination,
  setDestination,
  rideType,
  setRideType,
  handleRequestRide,
  formDisabled,
  isSubmittingRequest,
}: RequestRideCardProps) {
  return (
    <Card className="md:col-span-1">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CarFront className="mr-2 h-5 w-5 text-primary" /> Request a Ride
        </CardTitle>
        <CardDescription>Find a ride to your destination quickly.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="origin">Origin</Label>
          <Input 
            id="origin" 
            placeholder="Enter pickup location" 
            value={origin} 
            onChange={(e) => setOrigin(e.target.value)} 
            disabled={formDisabled} 
          />
        </div>
        <div>
          <Label htmlFor="destination">Destination</Label>
          <Input 
            id="destination" 
            placeholder="Enter drop-off location" 
            value={destination} 
            onChange={(e) => setDestination(e.target.value)} 
            disabled={formDisabled} 
          />
        </div>
        <div>
          <Label htmlFor="rideType">Ride Type</Label>
          <Select value={rideType} onValueChange={setRideType} disabled={formDisabled}>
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
        <Button onClick={handleRequestRide} className="w-full" isLoading={isSubmittingRequest} disabled={formDisabled}>
          Request Ride
        </Button>
      </CardFooter>
    </Card>
  );
}

