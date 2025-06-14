
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Banknote } from 'lucide-react';

interface PayoutSettingsCardProps {
  payoutSettingsInput: string;
  setPayoutSettingsInput: (value: string) => void;
  handleUpdatePayoutSettings: () => Promise<void>;
  currentPayoutDetails?: string;
  isLoading: boolean; // Overall data loading for the card/page
  isSubmittingUpdate: boolean; // Specific to this update action
  isDummyAdmin: boolean;
}

export default function PayoutSettingsCard({
  payoutSettingsInput,
  setPayoutSettingsInput,
  handleUpdatePayoutSettings,
  currentPayoutDetails,
  isLoading,
  isSubmittingUpdate,
  isDummyAdmin,
}: PayoutSettingsCardProps) {
  const showSkeletons = isLoading && !isDummyAdmin && !currentPayoutDetails && !payoutSettingsInput;

  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Banknote className="mr-2 h-5 w-5 text-primary" /> Payout Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {showSkeletons ? (
          <>
            <Skeleton className="h-5 w-1/2 mb-3" /> 
            <Skeleton className="h-10 w-full mb-2" /> 
            <Skeleton className="h-10 w-1/3" /> 
          </>
        ) : (
          <>
            {currentPayoutDetails && !isLoading ? (
              <p className="mb-2">Current: {currentPayoutDetails}</p>
            ) : !isLoading && !currentPayoutDetails ? ( 
              <p className="text-muted-foreground mb-2">No payout settings on file.</p>
            ) : null}
            {isLoading && !isDummyAdmin && currentPayoutDetails && <Skeleton className="h-5 w-1/2 mb-3" />}
            
            <div>
              <Label htmlFor="payout-settings-input">
                {currentPayoutDetails ? "Update Payout Information" : "Add Payout Information"}
              </Label>
              <Input 
                id="payout-settings-input" 
                placeholder="e.g., Bank Name, Account Type ****1234" 
                value={payoutSettingsInput}
                onChange={(e) => setPayoutSettingsInput(e.target.value)}
                disabled={isLoading || isSubmittingUpdate} 
              />
            </div>
            <Button 
              onClick={handleUpdatePayoutSettings} 
              className="w-full sm:w-auto"
              isLoading={isSubmittingUpdate} 
              disabled={isLoading || isSubmittingUpdate} 
            >
              {currentPayoutDetails ? "Update Payout Settings" : "Save Payout Settings"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

