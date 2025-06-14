
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { CreditCard } from 'lucide-react';

interface PaymentMethodCardProps {
  paymentMethodInput: string;
  setPaymentMethodInput: (value: string) => void;
  handleUpdatePaymentMethod: () => Promise<void>;
  currentPaymentMethod?: string;
  isLoading: boolean;
  isDummyAdmin: boolean;
}

export default function PaymentMethodCard({
  paymentMethodInput,
  setPaymentMethodInput,
  handleUpdatePaymentMethod,
  currentPaymentMethod,
  isLoading,
  isDummyAdmin,
}: PaymentMethodCardProps) {
  const showSkeletons = isLoading && !isDummyAdmin;

  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CreditCard className="mr-2 h-5 w-5 text-primary" /> Payment Method
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {showSkeletons ? (
          <>
            <Skeleton className="h-5 w-1/2 mb-3" /> {/* For "Current:" or "No method" text */}
            <Skeleton className="h-10 w-full mb-2" /> {/* For Input field */}
            <Skeleton className="h-10 w-1/3" /> {/* For Button */}
          </>
        ) : (
          <>
            {currentPaymentMethod ? (
              <p className="mb-2">Current: {currentPaymentMethod}</p>
            ) : !isLoading ? ( // Show "No payment method" only if not loading and no method exists
              <p className="text-muted-foreground mb-2">No payment method on file.</p>
            ) : null}
            
            <div>
              <Label htmlFor="payment-method-input">
                {currentPaymentMethod ? "Update Payment Information" : "Add Payment Information"}
              </Label>
              <Input 
                id="payment-method-input" 
                placeholder="e.g., Visa ending in 1234" 
                value={paymentMethodInput}
                onChange={(e) => setPaymentMethodInput(e.target.value)}
                disabled={isLoading} // Disable input if overall data is loading
              />
            </div>
            <Button 
              onClick={handleUpdatePaymentMethod} 
              className="w-full sm:w-auto"
              isLoading={isLoading && !paymentMethodInput && !currentPaymentMethod} // Button's own loading more tied to action or initial empty state load
              disabled={isLoading} // Disable button if overall data is loading
            >
              {currentPaymentMethod ? "Update Payment Method" : "Save Payment Method"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
