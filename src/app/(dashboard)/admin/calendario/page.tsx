'use client';

import { FullCalendar } from '@/components/dashboard/full-calendar';
import { adminCalendar } from '@/lib/data';

export default function AdminCalendarPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Calendario del Administrador
        </h1>
        <p className="text-muted-foreground">
            Supervisa fechas clave, reuniones y eventos de toda la institución.
        </p>
      </div>
      <FullCalendar events={adminCalendar} />
    </div>
  );
}
