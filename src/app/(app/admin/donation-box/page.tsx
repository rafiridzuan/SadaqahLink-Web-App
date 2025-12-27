
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ChevronRight,
  Phone,
  Signal,
  Wifi,
} from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import { useRouter } from 'next/navigation';

export default function DonationBoxPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">Donation Box Setup</h1>
          <p className="text-muted-foreground">
              Follow the steps to connect your phone to the device.
          </p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Connect to Donation Box Hotspot</CardTitle>
            <CardDescription>Use your phone's WiFi settings to connect directly to the donation box.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-center p-4 border rounded-lg">
                <Phone className="h-8 w-8 text-muted-foreground" />
                <ChevronRight className="h-6 w-6 text-muted-foreground mx-4" />
                <Signal className="h-8 w-8 text-muted-foreground" />
                <ChevronRight className="h-6 w-6 text-muted-foreground mx-4" />
                <Wifi className="h-8 w-8 text-primary" />
            </div>
            <p className="text-sm text-center text-muted-foreground">
              First, ensure your donation box is powered on. Then, go to your phone's WiFi settings and connect to the network named:
            </p>
            <div className="p-2 bg-muted rounded-md text-center font-mono">
                SadaqahLink_Config
            </div>
             <p className="text-sm text-center text-muted-foreground">
              Use this password:
            </p>
             <div className="p-2 bg-muted rounded-md text-center font-mono">
                12345678
            </div>
            <Alert>
              <Wifi className="h-4 w-4" />
              <AlertTitle>Important Note</AlertTitle>
              <AlertDescription>
                Your phone may say "No Internet Connection" for this network. This is normal.
              </AlertDescription>
            </Alert>
            <p className="text-sm text-center text-muted-foreground pt-2">
              Once connected, you can return to the app to configure the device's main WiFi connection (this feature is a work-in-progress).
            </p>
        </CardContent>
        <CardFooter>
            <Button className="w-full" disabled>Open WiFi Settings</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
