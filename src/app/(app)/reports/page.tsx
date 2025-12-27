
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Banknote, Printer, Sigma, HandCoins } from 'lucide-react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { onValue, ref } from 'firebase/database';
import { rtdb } from '@/lib/firebase';
import type { Donation } from '@/lib/types';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { useLanguage } from '@/hooks/use-language';
import { ms } from 'date-fns/locale';
import { enUS } from 'date-fns/locale';

export default function ReportsPage() {
    const { t, language } = useLanguage();
    const [allDonations, setAllDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [date, setDate] = useState<DateRange | undefined>({
      from: subDays(new Date(), 6),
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

    const handlePrint = () => {
        window.print();
    };

    const getPeriodString = () => {
        if (!date?.from) return t('reports.noDateSelected');
        const locale = language === 'ms' ? ms : enUS;
        const fromDate = format(date.from, 'd MMM, yyyy', { locale });
        const toDate = date.to ? format(date.to, 'd MMM, yyyy', { locale }) : fromDate;
        return fromDate === toDate ? fromDate : `${fromDate} - ${toDate}`;
    }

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
        const from = startOfDay(date.from).getTime();
        const to = date.to ? endOfDay(date.to) : endOfDay(date.from).getTime();
        return ts >= from && ts <= to;
    });
    
    const totalFilteredDonations = filteredDonations.reduce((sum, d) => sum + d.value, 0);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
              <HandCoins className="h-10 w-10 animate-bounce text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">{t('reports.title')}</h1>
                    <p className="text-muted-foreground">
                        {t('reports.description')}
                    </p>
                </div>
                <div className="flex w-full flex-col sm:flex-row items-center gap-2">
                    <DateRangePicker date={date} setDate={setDate} className="w-full sm:w-auto" />
                    <div className='flex w-full sm:w-auto items-center gap-2'>
                        <Button onClick={handlePrint} className="w-full sm:w-auto">
                            <Printer className="mr-2 h-4 w-4" />
                            {t('common.print')}
                        </Button>
                    </div>
                </div>
            </div>

            <div id="print-area">
                <Card>
                    <CardHeader className="text-center space-y-4">
                        <CardTitle className="text-3xl">{t('reports.reportTitle')}</CardTitle>
                        <CardDescription>
                            {t('reports.summaryFor')} {getPeriodString()}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">{t('reports.totalDonations')}</CardTitle>
                                    <Sigma className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{formatCurrency(totalFilteredDonations)}</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">{t('reports.totalTransactions')}</CardTitle>
                                    <Banknote className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{filteredDonations.length}</div>
                                </CardContent>
                            </Card>
                        </div>
                        
                        <div>
                            <h3 className="text-lg font-semibold mb-2">{t('reports.detailedTransactions')}</h3>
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
                                            <TableCell colSpan={3} className="text-center h-24">{t('reports.noTransactions')}</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                    </CardContent>
                    <CardFooter className="text-center text-xs text-muted-foreground">
                        {t('reports.generatedOn')} {format(new Date(), 'd MMM, yyyy, h:mm a', { locale: language === 'ms' ? ms : enUS })}
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
