
'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { format } from 'date-fns';
import { useLanguage } from '@/hooks/use-language';

interface DonationTrendChartProps {
  data: { date: string; total: number }[];
  description: string;
  rangeType: 'daily' | 'monthly' | 'yearly';
}

const chartConfig = {
  total: {
    label: "Donations",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export default function DonationTrendChart({ data, description, rangeType }: DonationTrendChartProps) {
    const { t } = useLanguage();
    const formatLabel = (value: string) => {
        try {
            if (rangeType === 'daily') {
                return format(new Date(value), 'd MMM');
            }
            if (rangeType === 'monthly') {
                return format(new Date(value + '-02'), 'MMM'); // Add day for valid date
            }
            if (rangeType === 'yearly') {
                return value; // 'YYYY'
            }
        } catch (e) {
            // In case of invalid date format
            return value;
        }
        return value;
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('statistics.donationTrend')}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
         <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart accessibilityLayer data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={formatLabel}
              />
              <YAxis
                  tickFormatter={(value) => `RM${value}`}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  width={80}
              />
              <Tooltip
                cursor={{ fill: 'hsl(var(--accent) / 0.2)' }}
                content={<ChartTooltipContent formatter={(value, name, item) => {
                    const { date } = item.payload;
                    let formattedDate = date;
                    try {
                        if (rangeType === 'daily') {
                            formattedDate = format(new Date(date), 'MMM d, yyyy');
                        } else if (rangeType === 'monthly') {
                            formattedDate = format(new Date(date + '-02'), 'MMM yyyy');
                        }
                    } catch (e) { /* use original date if format fails */ }

                    return (
                        <div>
                             <div className="font-medium mb-1">{formattedDate}</div>
                             <div>Total: RM{Number(value).toFixed(2)}</div>
                        </div>
                    )
                }}/>}
              />
              <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
