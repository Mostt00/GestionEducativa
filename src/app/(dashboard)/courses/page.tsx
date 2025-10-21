import { ArrowRight, BookOpen, Filter } from 'lucide-react';
import { studentCourses } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
                Mis Cursos
            </h2>
            <p className="text-muted-foreground">
                Gestiona y revisa todos tus cursos matriculados.
            </p>
        </div>
        <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filtrar por Semestre
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cursos Actuales</CardTitle>
          <CardDescription>
            Estos son los cursos en los que estás matriculado actualmente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre del Curso</TableHead>
                <TableHead>Materia</TableHead>
                <TableHead>Calificación Actual</TableHead>
                <TableHead className="text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentCourses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell className="font-medium">{course.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{course.subject}</Badge>
                  </TableCell>
                  <TableCell>{course.grade}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      Ver Detalles <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
