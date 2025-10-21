'use client';

import Link from 'next/link';
import { studentCourses } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export default function CoursesPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Mis Cursos
        </h1>
        <p className="text-muted-foreground">
            Explora el contenido y los detalles de cada uno de tus cursos.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {studentCourses.map((course) => (
          <Card key={course.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="leading-tight">{course.name}</CardTitle>
              <CardDescription>
                <Badge variant="outline">{course.subject}</Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              {/* Aquí se podría añadir más contenido editable en el futuro */}
              <p className="text-sm text-muted-foreground">
                Calificación actual: {course.grade}
              </p>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href={`/courses/${course.id}`}>
                  Ver Detalles <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
