
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ToggleRight } from 'lucide-react';

interface DriverModeCardProps {
  isDriverOnline: boolean;
  handleToggleOnlineStatus: (online: boolean) => void;
  isLoading: boolean;
  isTogglingOnline: boolean;
}

export default function DriverModeCard({
  isDriverOnline,
  handleToggleOnlineStatus,
  isLoading,
  isTogglingOnline,
}: DriverModeCardProps) {
  return (
    <Card className="md:col-span-1">
      <CardHeader>
        <CardTitle className="flex items-center">
          <ToggleRight className="mr-2 h-5 w-5 text-primary" />
          Driver Mode
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-center space-x-2">
        <Switch
          id="driver-online"
          checked={isDriverOnline}
          onCheckedChange={handleToggleOnlineStatus}
          disabled={isLoading || isTogglingOnline}
        />
        <Label htmlFor="driver-online">
          {isDriverOnline ? "You are Online" : "You are Offline"}
        </Label>
      </CardContent>
      <CardFooter>
        <CardDescription>
          {isDriverOnline
            ? "You will now receive ride requests."
            : "Go online to start receiving requests."}
        </CardDescription>
      </CardFooter>
    </Card>
  );
}
