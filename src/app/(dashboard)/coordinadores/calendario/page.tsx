'use client';

import { FullCalendar } from '@/components/dashboard/full-calendar';
import { coordinatorCalendar } from '@/lib/data';

export default function CoordinatorCalendarPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Calendario del Coordinador
        </h1>
        <p className="text-muted-foreground">
            Planifica reuniones, fechas de entrega de currículos y eventos del departamento.
        </p>
      </div>
      <FullCalendar events={coordinatorCalendar} />
    </div>
  );
}
