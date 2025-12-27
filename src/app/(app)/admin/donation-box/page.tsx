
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
import { useLanguage } from '@/hooks/use-language';

export default function DonationBoxPage() {
  const router = useRouter();
  const { t } = useLanguage();

  const handleOpenWifiSettings = () => {
    // This works on Windows 10/11 in browsers like Edge/Chrome.
    // Other OSs (macOS, iOS, Android) do not have a standard web API for this,
    // so for them, the button click won't do anything, and the user
    // should follow the manual instructions on the page.
    if (navigator.userAgent.indexOf("Win") != -1) {
        window.location.href = "ms-settings:network-wifi";
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">{t('donationBox.title')}</h1>
          <p className="text-muted-foreground">
              {t('donationBox.description')}
          </p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>{t('donationBox.cardTitle')}</CardTitle>
            <CardDescription>{t('donationBox.cardDescription')}</CardDescription>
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
              {t('donationBox.instruction1')}
            </p>
            <div className="p-2 bg-muted rounded-md text-center font-mono">
                SadaqahLink_Config
            </div>
             <p className="text-sm text-center text-muted-foreground">
              {t('donationBox.instruction2')}
            </p>
             <div className="p-2 bg-muted rounded-md text-center font-mono">
                12345678
            </div>
            <Alert>
              <Wifi className="h-4 w-4" />
              <AlertTitle>{t('donationBox.alertTitle')}</AlertTitle>
              <AlertDescription>
                {t('donationBox.alertDescription')}
              </AlertDescription>
            </Alert>
            <p className="text-sm text-center text-muted-foreground pt-2">
              {t('donationBox.instruction3')}
            </p>
        </CardContent>
        <CardFooter>
            <Button className="w-full" onClick={handleOpenWifiSettings}>{t('donationBox.buttonOpenWifi')}</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
