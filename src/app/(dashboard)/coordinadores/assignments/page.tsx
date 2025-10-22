'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function CoordinatorAssignmentsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Asignaciones de Profesores (Coordinador)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Este módulo está en construcción. Aquí los coordinadores podrán asignar profesores a los cursos.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
