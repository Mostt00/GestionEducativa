
'use client';

import { FullCalendar } from '@/components/dashboard/full-calendar';
import { coordinatorCalendar } from '@/lib/data';
import { useAuth } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';

export default function CoordinatorCalendarPage() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return (
        <div className="space-y-6">
            <div>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-5 w-64 mt-2" />
            </div>
            <Skeleton className="h-[70vh] w-full" />
        </div>
    )
  }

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
      <FullCalendar user={user} events={coordinatorCalendar} />
    </div>
  );
}
