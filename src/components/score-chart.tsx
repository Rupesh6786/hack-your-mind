'use client';

import { TrendingUp } from 'lucide-react';
import { RadialBar, RadialBarChart, PolarAngleAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';

interface ScoreChartProps {
  score: number;
}

export function ScoreChart({ score }: ScoreChartProps) {
  const chartData = [{ name: 'score', value: score, fill: 'hsl(var(--primary))' }];
  const chartConfig = {
    score: {
      label: 'Score',
    },
  };

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square h-full">
      <RadialBarChart
        data={chartData}
        startAngle={-90}
        endAngle={270}
        innerRadius="75%"
        outerRadius="100%"
        barSize={20}
        cy="50%"
      >
        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
        <RadialBar
          background={{ fill: 'hsl(var(--muted))' }}
          dataKey="value"
          cornerRadius={10}
        />
        <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-foreground text-4xl font-bold"
        >
            {score.toFixed(0)}%
        </text>
      </RadialBarChart>
    </ChartContainer>
  );
}
