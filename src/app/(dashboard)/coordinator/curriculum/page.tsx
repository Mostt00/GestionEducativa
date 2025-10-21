'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function CoordinatorCurriculumPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Currículo (Coordinador)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Este módulo está en construcción. Aquí los coordinadores podrán gestionar el currículo.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
