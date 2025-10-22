'use client';

import { useState, useEffect } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { studentCourses, users } from '@/lib/data';
import type { Course, Assignment, Role } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { FilePenLine, PlusCircle, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [userRole, setUserRole] = useState<Role>('student');

  useEffect(() => {
    // In a real app, you would fetch the current user's role
    const currentUser = users.find((u) => u.id === '1'); // Simulating student role
    if (currentUser) {
      setUserRole(currentUser.role);
    }
  }, []);


  useEffect(() => {
    const foundCourse = studentCourses.find((c) => c.id === courseId);
    if (foundCourse) {
      setCourse(foundCourse);
    } else {
      // In a real app, you might want to fetch course data from an API
      notFound();
    }
  }, [courseId]);

  if (!course) {
    return <div>Cargando...</div>;
  }

  const isEditable = userRole !== 'student';

  const getGradeColor = (grade: number | null) => {
    if (grade === null) return 'border-gray-500/30 bg-gray-500/10 text-gray-500';
    if (grade >= 3.0) return 'border-green-500/30 bg-green-500/10 text-green-600';
    if (grade >= 2.0) return 'border-yellow-500/30 bg-yellow-500/10 text-yellow-600';
    return 'border-red-500/30 bg-red-500/10 text-red-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Volver</span>
        </Button>
        <div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            {course.name}
          </h1>
          <p className="text-muted-foreground">{course.subject}</p>
        </div>
      </div>

      <Accordion type="multiple" defaultValue={course.cortes?.map(c => c.id)} className="w-full space-y-4">
        {course.cortes && course.cortes.length > 0 ? (
          course.cortes.map((corte) => (
            <AccordionItem value={corte.id} key={corte.id} className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <AccordionTrigger className="p-6">
                    <div className="flex w-full items-center justify-between">
                        <h3 className="font-semibold text-lg">{corte.name}</h3>
                         {isEditable && (
                            <Button size="sm" variant="outline" disabled className="mr-4">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Añadir Trabajo
                            </Button>
                        )}
                    </div>
                </AccordionTrigger>
              <AccordionContent className="p-6 pt-0">
                <div className="space-y-4">
                  {corte.assignments.map((assignment, index) => (
                    <div key={assignment.id}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{assignment.title} <span className="text-sm text-muted-foreground">({assignment.weight}%)</span></h4>
                          <p className="text-sm text-muted-foreground">{assignment.description}</p>
                        </div>
                        <div className="flex items-center gap-2 pl-4">
                            <Badge variant="outline" className={`font-mono text-base ${getGradeColor(assignment.grade)}`}>
                                {assignment.grade !== null ? assignment.grade.toFixed(2) : 'N/A'}
                            </Badge>
                            {isEditable && (
                                <>
                                    <Button variant="ghost" size="icon" disabled>
                                        <FilePenLine className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" disabled>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </>
                            )}
                        </div>
                      </div>
                      {index < corte.assignments.length - 1 && <Separator className="mt-4" />}
                    </div>
                  ))}
                   {corte.assignments.length === 0 && <p className="text-center text-muted-foreground">No hay trabajos para este corte.</p>}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))
        ) : (
          <Card>
            <CardContent className="p-6">
              <p className="text-center text-muted-foreground">No hay trabajos definidos para este curso.</p>
            </CardContent>
             {isEditable && <CardFooter>
                <Button disabled className="mx-auto">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Añadir Primer Trabajo
                </Button>
            </CardFooter>}
          </Card>
        )}
      </Accordion>
    </div>
  );
}
