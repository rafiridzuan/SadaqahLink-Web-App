
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  ChevronLeft,
  ChevronRight,
  Banknote,
  HandCoins,
} from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { subDays, startOfDay, endOfDay } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { onValue, ref } from 'firebase/database';
import { rtdb } from '@/lib/firebase';
import type { Donation } from '@/lib/types';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { useLanguage } from '@/hooks/use-language';

export default function TransactionsPage() {
  const { t, language } = useLanguage();
  const [allDonations, setAllDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });
  
  useEffect(() => {
    const donationsRef = ref(rtdb, 'transactions');
    const unsubscribe = onValue(donationsRef, (snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();
            const donationsArray: Donation[] = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            })).sort((a, b) => b.timestamp - a.timestamp);
            setAllDonations(donationsArray);
        } else {
            setAllDonations([]);
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatCurrency = (amountInCents: number) => {
    return new Intl.NumberFormat('ms-MY', {
      style: 'currency',
      currency: 'MYR',
    }).format(amountInCents / 100);
  };

  const formatDateTime = (timestamp: number) => {
    if (!timestamp) return 'N/A';
    try {
        const date = new Date(timestamp);
        if (isNaN(date.getTime())) return 'Invalid Date';
        return new Intl.DateTimeFormat(language === 'ms' ? 'ms-MY' : 'en-US', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(date);
    } catch (error) {
        return 'Invalid Date';
    }
  };
  
  const filteredDonations = allDonations.filter(d => {
      if (!d.timestamp || !date?.from) return false;
      const ts = d.timestamp;
      if (isNaN(ts)) return false;
      const from = startOfDay(date.from).getTime();
      const to = date.to ? endOfDay(date.to) : endOfDay(date.from).getTime();
      return ts >= from && ts <= to;
  });

  return (
    <div className="mx-auto w-full">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <CardTitle>{t('transactions.title')}</CardTitle>
                    <CardDescription>
                     {t('transactions.description')}
                    </CardDescription>
                </div>
                <div className="flex w-full sm:w-auto items-center">
                    <DateRangePicker date={date} setDate={setDate} className="w-full sm:w-auto" />
                </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className='flex justify-center items-center h-48'>
                <HandCoins className="h-10 w-10 animate-bounce text-primary" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('common.amount')}</TableHead>
                    <TableHead>{t('common.method')}</TableHead>
                    <TableHead>{t('common.dateTime')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDonations.length > 0 ? filteredDonations.map((donation) => (
                    <TableRow key={donation.id}>
                      <TableCell className="font-medium">
                        {formatCurrency(donation.value)}
                      </TableCell>
                      <TableCell>
                          <Badge variant="secondary" className="capitalize">
                              <Banknote className="mr-1 h-3 w-3" />
                              {t('common.cash')}
                          </Badge>
                      </TableCell>
                      <TableCell>{formatDateTime(donation.timestamp)}</TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center">
                            {t('transactions.noTransactions')}
                        </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
          <CardFooter className="flex justify-end items-center gap-2">
             <span className="text-sm text-muted-foreground">
                  {t('common.page', { current: 1, total: 1 })}
              </span>
              <Button variant="outline" size="icon" className="h-8 w-8" disabled>
                  <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8" disabled>
                  <ChevronRight className="h-4 w-4" />
              </Button>
          </CardFooter>
        </Card>
    </div>
  );
}
