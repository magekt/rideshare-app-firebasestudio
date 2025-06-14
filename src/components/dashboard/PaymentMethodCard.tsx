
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
  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CreditCard className="mr-2 h-5 w-5 text-primary" /> Payment Method
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading && !currentPaymentMethod && !paymentMethodInput && !isDummyAdmin ? (
          <>
            <Skeleton className="h-5 w-1/2 mb-3" />
            <Skeleton className="h-10 w-full mb-2" />
            <Skeleton className="h-10 w-1/3" />
          </>
        ) : currentPaymentMethod && !paymentMethodInput && !isLoading ? (
          <p className="mb-2">Current: {currentPaymentMethod}</p>
        ) : (
          (!isDummyAdmin && !currentPaymentMethod && !isLoading && !paymentMethodInput) && 
          <p className="text-muted-foreground mb-2">No payment method on file.</p>
        )}
        {(isDummyAdmin && !currentPaymentMethod && !paymentMethodInput && !isLoading) && (
          <p className="text-muted-foreground mb-2">No payment method on file.</p>
        )}
        {currentPaymentMethod && paymentMethodInput && !isLoading && currentPaymentMethod !== paymentMethodInput && (
          <p className="mb-2 text-sm text-muted-foreground">Current: {currentPaymentMethod}</p>
        )}
        
        <div>
          <Label htmlFor="payment-method-input">Payment Information</Label>
          <Input 
            id="payment-method-input" 
            placeholder="e.g., Visa ending in 1234" 
            value={paymentMethodInput}
            onChange={(e) => setPaymentMethodInput(e.target.value)}
            disabled={isLoading}
          />
        </div>
        <Button 
          onClick={handleUpdatePaymentMethod} 
          className="w-full sm:w-auto"
          isLoading={isLoading}
        >
          Update Payment Method
        </Button>
      </CardContent>
    </Card>
  );
}

    