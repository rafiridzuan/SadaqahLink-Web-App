
'use client';

import { useEffect, useState, useMemo } from 'react';
import DonationTrendChart from '@/components/statistics/donation-trend-chart';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Award, Sigma, HandCoins } from 'lucide-react';
import { format, subDays, startOfDay, eachDayOfInterval, eachMonthOfInterval, eachYearOfInterval, differenceInDays, endOfDay } from 'date-fns';
import { onValue, ref } from 'firebase/database';
import { rtdb } from '@/lib/firebase';
import type { Donation } from '@/lib/types';
import { DateRange } from 'react-day-picker';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { useLanguage } from '@/hooks/use-language';
import { enUS, ms } from 'date-fns/locale';

export default function StatisticsPage() {
    const { t, language } = useLanguage();
    const [donations, setDonations] = useState<Donation[]>([]);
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
                setDonations(donationsArray);
            } else {
                setDonations([]);
            }
            setLoading(false);
        }, (error) => {
            console.error("Firebase read failed: " + error.name);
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

    const filteredDonations = useMemo(() => {
        return donations.filter(d => {
            if (!d.timestamp || !date?.from) return false;
            const ts = d.timestamp;
            if (isNaN(ts)) return false;
            const from = startOfDay(date.from);
            const to = date.to ? startOfDay(date.to) : from; // use startOfDay for comparison
            return ts >= from.getTime() && ts < endOfDay(to).getTime();
        });
    }, [donations, date]);

    const { trendData, highestDonationDay, averageCollection, trendDescription, avgDescription, trendInterval } = useMemo(() => {
        const locale = language === 'ms' ? ms : enUS;
        if (!date?.from) return { trendData: [], highestDonationDay: { date: 'N/A', amount: 0 }, averageCollection: 0, trendDescription: '', avgDescription: '', trendInterval: 'daily' };

        const from = date.from;
        const to = date.to || date.from;
        
        let trendData: { date: string, total: number }[] = [];
        let trendDescription = '';
        let avgDescription = '';
        let trendInterval: 'daily' | 'monthly' | 'yearly' = 'daily';

        const daysDifference = differenceInDays(to, from);

        if (daysDifference > 365) { // More than a year -> show yearly
            trendInterval = 'yearly';
            const years = eachYearOfInterval({ start: from, end: to });
            const yearlyTotals = new Map<string, number>(years.map(y => [format(y, 'yyyy'), 0]));
             filteredDonations.forEach(donation => {
                const yearKey = format(new Date(donation.timestamp), 'yyyy');
                if(yearlyTotals.has(yearKey)) {
                     yearlyTotals.set(yearKey, yearlyTotals.get(yearKey)! + donation.value);
                }
            });
            trendData = Array.from(yearlyTotals.entries()).map(([date, total]) => ({ date, total: total / 100 }));
            trendDescription = t('statistics.trendYearly', { from: format(from, 'yyyy'), to: format(to, 'yyyy') });

        } else if (daysDifference > 31) { // More than a month -> show monthly
            trendInterval = 'monthly';
            const months = eachMonthOfInterval({ start: from, end: to });
            const monthlyTotals = new Map<string, number>(months.map(m => [format(m, 'yyyy-MM'), 0]));
            filteredDonations.forEach(donation => {
                const monthKey = format(new Date(donation.timestamp), 'yyyy-MM');
                if (monthlyTotals.has(monthKey)) {
                    monthlyTotals.set(monthKey, monthlyTotals.get(monthKey)! + donation.value);
                }
            });
            trendData = Array.from(monthlyTotals.entries()).map(([date, total]) => ({ date, total: total / 100 }));
            trendDescription = t('statistics.trendMonthly', { from: format(from, 'MMM yyyy', {locale}), to: format(to, 'MMM yyyy', {locale}) });
        } else { // Default to daily
            trendInterval = 'daily';
            const days = eachDayOfInterval({ start: from, end: to });
            const dailyTotals = new Map<string, number>(days.map(d => [format(d, 'yyyy-MM-dd'), 0]));
            filteredDonations.forEach(donation => {
                const dateKey = format(new Date(donation.timestamp), 'yyyy-MM-dd');
                if (dailyTotals.has(dateKey)) {
                    dailyTotals.set(dateKey, dailyTotals.get(dateKey)! + donation.value);
                }
            });
            trendData = Array.from(dailyTotals.entries()).map(([date, total]) => ({ date, total: total / 100 }));
            trendDescription = t('statistics.trendDaily', { from: format(from, 'd MMM', {locale}), to: format(to, 'd MMM, yyyy', {locale}) });
        }
        
        avgDescription = t('statistics.avgDescription');


        // Highest Donation Day within the filtered period
        const dailyTotalsForHighest = new Map<string, number>();
        filteredDonations.forEach(donation => {
            const dateKey = format(startOfDay(new Date(donation.timestamp)), 'yyyy-MM-dd');
            const currentTotal = dailyTotalsForHighest.get(dateKey) || 0;
            dailyTotalsForHighest.set(dateKey, currentTotal + donation.value);
        });
        
        let highestDonationDay = { date: 'N/A', amount: 0 };
        dailyTotalsForHighest.forEach((amount, date) => {
            if (amount > highestDonationDay.amount) {
                highestDonationDay = { date, amount };
            }
        });

        // Average Collection
        const totalCollection = filteredDonations.reduce((sum, item) => sum + item.value, 0);
        const daysInInterval = differenceInDays(to, from) + 1;
        const averageCollection = daysInInterval > 0 ? totalCollection / daysInInterval : 0;
        
        return { trendData, highestDonationDay, averageCollection, trendDescription, avgDescription, trendInterval };
    }, [filteredDonations, date, language, t]);
    
    if(loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <HandCoins className="h-10 w-10 animate-bounce text-primary" />
            </div>
        );
    }

  return (
    <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
             <div>
                <h1 className="text-2xl font-semibold">{t('statistics.title')}</h1>
                <p className="text-muted-foreground">
                    {t('statistics.description')}
                </p>
            </div>
            <div className="flex w-full sm:w-auto items-center">
                <DateRangePicker date={date} setDate={setDate} className="w-full sm:w-auto" />
            </div>
        </div>
      <div className="grid gap-4 md:gap-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{t('statistics.highestDonationDay')}</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(highestDonationDay.amount)}</div>
                    <p className="text-xs text-muted-foreground">
                        {highestDonationDay.date !== 'N/A' ? t('statistics.onDate', { date: format(new Date(highestDonationDay.date), 'd MMM, yyyy', { locale: language === 'ms' ? ms : enUS }) }) : 'N/A'}
                    </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{t('statistics.averageDailyCollection')}</CardTitle>
                    <Sigma className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(averageCollection)}</div>
                    <p className="text-xs text-muted-foreground">
                        {avgDescription}
                    </p>
                </CardContent>
            </Card>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4 md:gap-8">
          <DonationTrendChart data={trendData} description={trendDescription} rangeType={trendInterval} />
        </div>
      </div>
    </div>
  );
}
