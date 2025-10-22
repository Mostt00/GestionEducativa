'use client';

import { FullCalendar } from '@/components/dashboard/full-calendar';
import { studentCalendar } from '@/lib/data';

export default function CalendarPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Calendario Académico
        </h1>
        <p className="text-muted-foreground">
            Organiza tu horario, eventos y entregas en un solo lugar.
        </p>
      </div>
      <FullCalendar events={studentCalendar} />
    </div>
  );
}
