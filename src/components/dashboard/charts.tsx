'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

const userRoleData = [
  { role: 'Estudiantes', count: 1254, fill: 'var(--color-chart-1)' },
  { role: 'Profesores', count: 87, fill: 'var(--color-chart-2)' },
  { role: 'Admins', count: 12, fill: 'var(--color-chart-3)' },
  { role: 'Coordinadores', count: 23, fill: 'var(--color-chart-4)' },
];

const courseData = [
    { subject: 'Ciencia', courses: 45, fill: 'var(--color-chart-1)' },
    { subject: 'Mates', courses: 38, fill: 'var(--color-chart-2)' },
    { subject: 'Historia', courses: 32, fill: 'var(--color-chart-3)' },
    { subject: 'Literatura', courses: 28, fill: 'var(--color-chart-4)' },
    { subject: 'Artes', courses: 22, fill: 'var(--color-chart-5)' },
];

const chartConfig = {
  count: {
    label: 'Nº de Usuarios',
  },
  courses: {
    label: 'Nº de Cursos',
  }
};

export function UserRoleChart() {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <BarChart data={userRoleData} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="role"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Bar dataKey="count" radius={5} />
          </BarChart>
        </ChartContainer>
      </ResponsiveContainer>
    </div>
  );
}

export function CourseDistributionChart() {
    return (
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ChartContainer config={chartConfig} className="h-full w-full">
            <BarChart data={courseData} layout="vertical" accessibilityLayer>
              <CartesianGrid horizontal={false} />
              <YAxis
                dataKey="subject"
                type="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <XAxis type="number" hide />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="courses" layout="vertical" radius={5} />
            </BarChart>
          </ChartContainer>
        </ResponsiveContainer>
      </div>
    );
  }
