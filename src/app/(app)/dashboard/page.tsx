
'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Banknote, Calendar, TrendingUp, HandCoins } from 'lucide-react';
import { onValue, ref } from 'firebase/database';
import { rtdb } from '@/lib/firebase';
import type { Donation } from '@/lib/types';
import { startOfToday, startOfMonth, endOfToday } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';

const formatCurrency = (amountInCents: number) => {
  return new Intl.NumberFormat('ms-MY', {
    style: 'currency',
    currency: 'MYR',
  }).format(amountInCents / 100);
};

const formatDateTime = (timestamp: number, lang: string) => {
    if (!timestamp) return 'N/A';
    try {
        const date = new Date(timestamp);
        if (isNaN(date.getTime())) return 'Invalid Date';
        return new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-US', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(date);
    } catch (error) {
        return 'Invalid Date';
    }
}

export default function DashboardPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();
  const latestDonationId = useRef<string | null>(null);
  const { t, language } = useLanguage();

  const notificationMessages: Record<string, { title: string; description: string }> = {
    '100': {
      title: t('notifications.100.title'),
      description: t('notifications.100.description'),
    },
    '500': {
        title: t('notifications.500.title'),
        description: t('notifications.500.description'),
    },
    '1000': {
        title: t('notifications.1000.title'),
        description: t('notifications.1000.description'),
    },
    '2000': {
        title: t('notifications.2000.title'),
        description: t('notifications.2000.description'),
    },
    '5000': {
        title: t('notifications.5000.title'),
        description: t('notifications.5000.description'),
    },
    '10000': {
        title: t('notifications.10000.title'),
        description: t('notifications.10000.description'),
    },
  };


  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const donationsRef = ref(rtdb, 'transactions');
    const unsubscribe = onValue(donationsRef, (snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();
            const donationsArray: Donation[] = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            })).sort((a, b) => b.timestamp - a.timestamp); // Sort by most recent
            
            const currentTotal = donationsArray.reduce((sum, d) => sum + d.value, 0);

            if (latestDonationId.current && donationsArray.length > 0 && donationsArray[0].id !== latestDonationId.current) {
                const newDonation = donationsArray[0];
                const donationValueStr = newDonation.value.toString();
                
                if (notificationMessages[donationValueStr]) {
                    let { title, description } = notificationMessages[donationValueStr];
                    title = title.replace('{total}', formatCurrency(currentTotal).replace('RM',''));

                    toast({ title, description });
                }
            }
            
            if (donationsArray.length > 0) {
                latestDonationId.current = donationsArray[0].id;
            }

            setDonations(donationsArray);
        } else {
            setDonations([]);
        }
        setLoading(false);
    });

    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const todayStart = startOfToday().getTime();
  const monthStart = startOfMonth(currentTime).getTime();
  const nowTime = currentTime.getTime();

  // Filter out future transactions from all calculations
  const pastAndPresentDonations = donations.filter(d => d.timestamp && d.timestamp <= nowTime);

  const totalDonations = pastAndPresentDonations.reduce((sum, d) => sum + d.value, 0);
  const todaysDonations = pastAndPresentDonations.filter(d => d.timestamp >= todayStart && d.timestamp <= nowTime).reduce((sum, d) => sum + d.value, 0);
  const thisMonthDonations = pastAndPresentDonations.filter(d => d.timestamp >= monthStart).reduce((sum, d) => sum + d.value, 0);

  const recentDonations = donations.slice(0, 5);
  
  if (loading) {
    return (
        <div className="flex h-64 items-center justify-center">
            <HandCoins className="h-10 w-10 animate-bounce text-primary" />
        </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('dashboard.totalDonations')}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalDonations)}</div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.totalDonationsDesc')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.thisMonth')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(thisMonthDonations)}</div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.thisMonthDesc')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.todayDonations')}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(todaysDonations)}</div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.todayDonationsDesc')}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.recentTransactions')}</CardTitle>
          <CardDescription>
            {t('dashboard.recentTransactionsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('common.amount')}</TableHead>
                <TableHead>{t('common.method')}</TableHead>
                <TableHead>{t('common.dateTime')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentDonations.map((donation) => (
                <TableRow key={donation.id}>
                  <TableCell className="font-medium">
                    {formatCurrency(donation.value)}
                  </TableCell>
                  <TableCell>
                    <Badge variant='secondary' className="capitalize">
                      <Banknote className="mr-1 h-3 w-3" />
                      {t('common.cash')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {formatDateTime(donation.timestamp, language)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
