'use client';

import { FullCalendar } from '@/components/dashboard/full-calendar';
import { teacherCalendar } from '@/lib/data';

export default function TeacherCalendarPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Calendario del Docente
        </h1>
        <p className="text-muted-foreground">
            Organiza tus clases, reuniones y fechas límite.
        </p>
      </div>
      <FullCalendar events={teacherCalendar} />
    </div>
  );
}
