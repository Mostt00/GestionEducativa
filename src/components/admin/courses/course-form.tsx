'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState } from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { Course, User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { createCourse, updateCourse, type CourseData } from '@/lib/course-actions';
import { useFirestore } from '@/firebase';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  descripcion: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
  profesorAsignado: z.string().optional(),
  grado: z.string().min(1, 'El grado o nivel es requerido.'),
  tipoInstitucion: z.enum(['colegio', 'universidad'], { required_error: 'Debe seleccionar un tipo de institución.' }),
  cortePeriodo: z.coerce.number().min(1).max(3),
});

type FormValues = z.infer<typeof formSchema>;

interface CourseFormProps {
  course?: Course | null;
  teachers: User[];
  onClose: () => void;
  onSuccess: () => void;
}

const collegeGrades = Array.from({ length: 11 }, (_, i) => `${i + 1}`);
const universitySemesters = Array.from({ length: 10 }, (_, i) => `${i + 1}º Semestre`);

export function CourseForm({ course, teachers, onClose, onSuccess }: CourseFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: course?.nombre || '',
      descripcion: course?.descripcion || '',
      profesorAsignado: course?.profesorAsignado || 'unassigned',
      grado: course?.grado || '',
      tipoInstitucion: course?.tipoInstitucion,
      cortePeriodo: course?.cortePeriodo || 1,
    },
  });

  const tipoInstitucion = form.watch('tipoInstitucion');

  const onSubmit = async (data: FormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo conectar a la base de datos.' });
      return;
    }

    setIsLoading(true);
    try {
      const courseData: Omit<Course, 'id' | 'codigo' | 'fechaCreacion'> = {
        ...data,
        profesorAsignado: data.profesorAsignado === 'unassigned' ? '' : data.profesorAsignado || '',
      };
      
      if (course) {
        await updateCourse(firestore, course.id, courseData);
      } else {
        await createCourse(firestore, courseData);
      }
      onSuccess();
    } catch (error: any) {
      console.error('Error saving course:', error);
      toast({
        variant: 'destructive',
        title: 'Error al guardar',
        description: error.message || 'Ocurrió un error inesperado al guardar el curso.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onClose}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <CardTitle>{course ? 'Editar Curso' : 'Crear Nuevo Curso'}</CardTitle>
            <CardDescription>{course ? `Actualiza los detalles del curso ${course.nombre}.` : 'Añade un nuevo curso al sistema.'}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="nombre" render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Curso</FormLabel>
                  <FormControl><Input placeholder="ej. Matemáticas 101" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              
              <div className="space-y-2">
                <Label>Código del Curso</Label>
                <Input value={course?.codigo || 'Se generará automáticamente'} disabled />
                <FormDescription>El código no se puede modificar.</FormDescription>
              </div>

              <FormField control={form.control} name="descripcion" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Descripción</FormLabel>
                  <FormControl><Textarea placeholder="Describe brevemente el curso..." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="tipoInstitucion" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Institución</FormLabel>
                  <Select onValueChange={(value) => { field.onChange(value); form.setValue('grado', ''); }} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="colegio">Colegio</SelectItem>
                      <SelectItem value="universidad">Universidad</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              {tipoInstitucion && (
                <>
                    {tipoInstitucion === 'colegio' && (
                        <FormField control={form.control} name="grado" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Grado</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el grado" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {collegeGrades.map(grade => <SelectItem key={grade} value={grade}>{grade}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                    )}

                    {tipoInstitucion === 'universidad' && (
                        <FormField control={form.control} name="grado" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Semestre</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el semestre" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {universitySemesters.map(semester => <SelectItem key={semester} value={semester}>{semester}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                    )}
                </>
              )}
              
              {tipoInstitucion && (
                <FormField control={form.control} name="cortePeriodo" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tipoInstitucion === 'universidad' ? 'Corte' : 'Período'}</FormLabel>
                    <Select onValueChange={(val) => field.onChange(Number(val))} defaultValue={String(field.value)}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una opción" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3">3</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              )}

              <FormField control={form.control} name="profesorAsignado" render={({ field }) => (
                <FormItem>
                  <FormLabel>Profesor Asignado</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un profesor" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="unassigned">Sin Asignar</SelectItem>
                      {teachers.map(teacher => (
                        <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

            </div>
            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {course ? 'Guardar Cambios' : 'Crear Curso'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
