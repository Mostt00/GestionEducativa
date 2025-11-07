import type { User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { teacherCourses } from '@/lib/data';
import { BookOpen, Bot, GraduationCap, ArrowRight } from 'lucide-react';
import { ScheduleGenerator } from './schedule-generator';
import { useState, useEffect } from 'react';
import { NewsCarousel } from './news-carousel';

interface TeacherDashboardProps {
  user: User;
}

export default function TeacherDashboard({ user }: TeacherDashboardProps) {
    const [greeting, setGreeting] = useState('');

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) {
        setGreeting('Buenos días');
        } else if (hour < 18) {
        setGreeting('Buenas tardes');
        } else {
        setGreeting('Buenas noches');
        }
    }, []);

  return (
    <div className="flex flex-col gap-6">
      <NewsCarousel />
      <div className="space-y-6">
          <div className="lg:col-span-3">
              <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
                  ¡{greeting}, {user.name}!
              </h2>
              <p className="text-muted-foreground">
                  ¿Listo para inspirar a algunos estudiantes hoy?
              </p>
          </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                Generador de Horarios con IA
              </CardTitle>
              <CardDescription>
                Genera automáticamente un horario de curso basado en tu disponibilidad y el plan de estudios.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScheduleGenerator />
            </CardContent>
          </Card>
          
          <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                        Mis Cursos
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3">
                    {teacherCourses.map(course => (
                        <li key={course.id} className="flex items-center justify-between">
                            <span className="font-medium">{course.name}</span>
                            <Button variant="ghost" size="sm">Gestionar</Button>
                        </li>
                    ))}
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button variant="outline" className="ml-auto w-full">Ver Todos los Cursos <ArrowRight className="ml-2 h-4 w-4"/></Button>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5 text-primary" />
                        Libro de Calificaciones
                    </CardTitle>
                    <CardDescription>
                        Gestiona las calificaciones de los estudiantes para tus cursos.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button className="w-full">Abrir Libro de Calificaciones</Button>
                </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
