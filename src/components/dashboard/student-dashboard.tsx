'use client';

import {
  ArrowRight,
  BookOpen,
  Calendar,
  CreditCard,
} from 'lucide-react';
import type { User, CalendarEvent } from '@/lib/types';
import {
  studentCourses,
  studentCalendar,
  studentFinances,
} from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { isToday, isTomorrow } from 'date-fns';
import { NewsCarousel } from './news-carousel';


interface StudentDashboardProps {
  user: User;
}

const getStatusColor = (status: 'Pagado' | 'Pendiente' | 'Vencido') => {
    switch (status) {
        case 'Pagado': return 'bg-green-500/20 text-green-700 dark:bg-green-500/10 dark:text-green-400 border-green-500/30';
        case 'Pendiente': return 'bg-yellow-500/20 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400 border-yellow-500/30';
        case 'Vencido': return 'bg-red-500/20 text-red-700 dark:bg-red-500/10 dark:text-red-400 border-red-500/30';
    }
}

const EventList = ({ title, events }: { title: string, events: CalendarEvent[] }) => {
    if (events.length === 0) {
      return (
        <div>
          <h4 className="font-medium text-sm mb-2">{title}</h4>
          <p className="text-sm text-muted-foreground">No hay eventos programados.</p>
        </div>
      );
    }
  
    return (
      <div>
        <h4 className="font-medium text-sm mb-3">{title}</h4>
        <ul className="space-y-4">
          {events.map((event) => (
            <li key={event.id} className="flex items-start gap-4">
              <div
                className={`mt-1 flex h-8 w-8 items-center justify-center rounded-lg ${
                  event.type === 'class' ? 'bg-primary/10' : 'bg-accent/10'
                }`}
              >
                {event.type === 'class' ? (
                  <BookOpen className="h-4 w-4 text-primary" />
                ) : (
                  <Calendar className="h-4 w-4 text-accent-foreground" />
                )}
              </div>
              <div>
                <p className="font-medium">{event.title}</p>
                <p className="text-sm text-muted-foreground">{event.time}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  };

export default function StudentDashboard({ user }: StudentDashboardProps) {
  const [greeting, setGreeting] = useState('');
  const [todayEvents, setTodayEvents] = useState<CalendarEvent[]>([]);
  const [tomorrowEvents, setTomorrowEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting('Buenos días');
    } else if (hour < 18) {
      setGreeting('Buenas tardes');
    } else {
      setGreeting('Buenas noches');
    }

    const today = studentCalendar.filter(event => isToday(new Date(event.date)));
    const tomorrow = studentCalendar.filter(event => isTomorrow(new Date(event.date)));
    setTodayEvents(today);
    setTomorrowEvents(tomorrow);

  }, []);

  return (
    <div className="flex flex-col gap-6">
        <NewsCarousel />

      <div>
        <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
          ¡{greeting}, {user.name.split(' ')[0]}!
        </h2>
        <p className="text-muted-foreground">
          Aquí está tu resumen académico de hoy.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Mis Cursos
            </CardTitle>
            <CardDescription>
              Tus cursos actuales y sus calificaciones.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre del curso</TableHead>
                  <TableHead className="text-right">Calificación</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentCourses.slice(0, 5).map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-medium">{course.name}</TableCell>
                    <TableCell className="text-right">
                      {course.grade}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter>
              <Button asChild variant="outline" className="ml-auto">
                <Link href="/estudiantes/calificaciones">
                    Ver Todas las Calificaciones <ArrowRight className="ml-2 h-4 w-4"/>
                </Link>
              </Button>
          </CardFooter>
        </Card>

        <div className="flex flex-col gap-6">
            <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Próximamente
                </CardTitle>
                <CardDescription>Tu horario para hoy y mañana.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <EventList title="Hoy" events={todayEvents} />
               <EventList title="Mañana" events={tomorrowEvents} />
            </CardContent>
            </Card>
            <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Finanzas
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {studentFinances.slice(0, 2).map((item) => (
                <div key={item.id} className="flex flex-col justify-between">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="font-medium">{item.description}</p>
                            <p className="text-sm text-muted-foreground">
                                ${item.amount.toFixed(2)}
                            </p>
                        </div>
                        <Badge className={getStatusColor(item.status)} variant="outline">{item.status}</Badge>
                    </div>
                </div>
                ))}
            </CardContent>
            <CardFooter>
                <Button asChild variant="secondary" className="w-full">
                    <Link href="/estudiantes/finanzas">
                        Ir a Facturación
                    </Link>
                </Button>
            </CardFooter>
            </Card>
        </div>
      </div>
    </div>
  );
}
