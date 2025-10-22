'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function TeacherGradesPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Libro de Calificaciones (Profesor)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Este módulo está en construcción. Aquí los profesores podrán gestionar las calificaciones.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
