import type { User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Users, BarChart3, PlusCircle } from 'lucide-react';
import { CourseDistributionChart } from './charts';
import { NewsCarousel } from './news-carousel';

interface CoordinatorDashboardProps {
  user: User;
}

export default function CoordinatorDashboard({ user }: CoordinatorDashboardProps) {
  return (
    <div className="flex flex-col gap-6">
      <NewsCarousel />
      <div className="space-y-6">
        <div>
          <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Espacio de Trabajo del Coordinador
          </h2>
          <p className="text-muted-foreground">
            Supervisa el plan de estudios y gestiona los recursos del departamento.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Rendimiento del Departamento
              </CardTitle>
              <CardDescription>Distribución de cursos por materia.</CardDescription>
            </CardHeader>
            <CardContent>
              <CourseDistributionChart />
            </CardContent>
          </Card>

          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Gestión de Currículo
                </CardTitle>
                <CardDescription>
                  Revisa y actualiza los planes de estudio de los cursos.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                  <Button>Revisar Currículos</Button>
                  <Button variant="secondary"><PlusCircle className="mr-2 h-4 w-4"/>Proponer Nuevo Curso</Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Asignaciones de Profesores
                </CardTitle>
                <CardDescription>
                  Asigna profesores a los cursos para el próximo semestre.
                </CardDescription>
              </CardHeader>
              <CardContent>
                  <Button className="w-full">Gestionar Asignaciones</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
