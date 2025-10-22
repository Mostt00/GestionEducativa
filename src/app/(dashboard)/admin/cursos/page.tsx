'use client';

import { useState, useEffect } from 'react';
import type { Course, User } from '@/lib/types';
import { listenToCourses, deleteCourse } from '@/lib/course-actions';
import { PlusCircle } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CourseTable } from '@/components/admin/courses/course-table';
import { CourseForm } from '@/components/admin/courses/course-form';
import { DeleteCourseDialog } from '@/components/admin/courses/delete-course-dialog';

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore) return;

    setIsLoading(true);
    const unsubscribeCourses = listenToCourses(firestore, (newCourses) => {
      setCourses(newCourses);
      setIsLoading(false);
    }, (error) => {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error al cargar cursos',
        description: 'No se pudieron cargar los cursos desde Firestore.',
      });
      setIsLoading(false);
    });
    
    // Fetch teachers
    const teachersQuery = query(collection(firestore, 'users'), where('role', '==', 'teacher'));
    const unsubscribeTeachers = onSnapshot(teachersQuery, (snapshot) => {
      const teacherData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setTeachers(teacherData);
    });

    return () => {
      unsubscribeCourses();
      unsubscribeTeachers();
    };
  }, [firestore, toast]);

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setIsFormOpen(true);
  };

  const handleAddNewCourse = () => {
    setSelectedCourse(null);
    setIsFormOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedCourse(null);
    toast({
      title: selectedCourse ? 'Curso actualizado' : 'Curso creado',
      description: `El curso se ha ${selectedCourse ? 'actualizado' : 'creado'} correctamente.`,
    });
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedCourse(null);
  };
  
  const handleDeleteRequest = (course: Course) => {
    setCourseToDelete(course);
  };
  
  const handleDeleteConfirm = async () => {
    if (!courseToDelete || !firestore) return;

    try {
      await deleteCourse(firestore, courseToDelete.id);
      toast({
        title: 'Curso Eliminado',
        description: `${courseToDelete.nombre} ha sido eliminado.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error al eliminar',
        description: 'No se pudo eliminar el curso.',
      });
    } finally {
      setCourseToDelete(null);
    }
  };

  if (isFormOpen) {
    return (
      <CourseForm
        course={selectedCourse}
        teachers={teachers}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
      />
    );
  }

  return (
    <>
      {courseToDelete && (
        <DeleteCourseDialog
          course={courseToDelete}
          isOpen={!!courseToDelete}
          onClose={() => setCourseToDelete(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
              Gestión de Cursos
            </h1>
            <p className="text-muted-foreground">
              Crea, edita y gestiona los cursos del sistema.
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleAddNewCourse}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Nuevo Curso
            </Button>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Lista de Cursos</CardTitle>
            <CardDescription>
              Un total de {courses.length} cursos registrados en el sistema.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CourseTable 
              data={courses}
              teachers={teachers}
              isLoading={isLoading}
              onEdit={handleEditCourse}
              onDelete={handleDeleteRequest}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
