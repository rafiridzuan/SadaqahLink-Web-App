
'use client';

import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';

interface PaymentMethodChartProps {
  data: { name: string; value: number, fill: string }[];
}

const chartConfig = {
  amount: {
    label: 'Amount',
  },
  'QR Pay': {
    label: 'QR Pay',
    color: 'hsl(var(--primary))',
  },
  Cash: {
    label: 'Cash',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;

export default function PaymentMethodChart({ data }: PaymentMethodChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Methods</CardTitle>
        <CardDescription>Breakdown of donations by payment method.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <PieChart accessibilityLayer>
              <Tooltip content={<ChartTooltipContent hideLabel />} />
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                dataKey="value"
                nameKey="name"
              >
                 {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
               <ChartLegend
                content={<ChartLegendContent nameKey="name" />}
                />
            </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
