'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateCourseSchedule } from '@/ai/flows/generate-course-schedule';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { predefinedCurricula } from '@/lib/data';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  courseName: z.string().min(1, 'Por favor, selecciona un curso.'),
  teacherAvailability: z.string().min(10, 'Por favor, introduce tu disponibilidad.'),
});

type FormValues = z.infer<typeof formSchema>;

export function ScheduleGenerator() {
  const [generatedSchedule, setGeneratedSchedule] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courseName: '',
      teacherAvailability: 'Lun 9am-12pm, Mie 2pm-5pm, Vie 9am-11am',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    setGeneratedSchedule(null);
    try {
      const result = await generateCourseSchedule({
        ...data,
        predefinedCurricula: predefinedCurricula[data.courseName as keyof typeof predefinedCurricula],
      });
      setGeneratedSchedule(result.schedule);
    } catch (e: any) {
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Error al generar el horario',
        description: 'Ocurrió un error inesperado. Por favor, inténtalo de nuevo.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="courseName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Curso</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un curso para programar" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.keys(predefinedCurricula).map((course) => (
                      <SelectItem key={course} value={course}>
                        {course}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="teacherAvailability"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tu Disponibilidad</FormLabel>
                <FormControl>
                  <Textarea placeholder="ej. Lunes 9am-12pm, Miércoles 2pm-5pm" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generar Horario
          </Button>
        </form>
      </Form>
      {(isLoading || generatedSchedule) && (
        <div className="mt-6 rounded-lg border bg-muted/50 p-4">
          <h3 className="mb-2 font-semibold">Horario Generado</h3>
          {isLoading ? (
            <div className="space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted-foreground/20"></div>
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted-foreground/20"></div>
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted-foreground/20"></div>
            </div>
          ) : (
            <pre className="whitespace-pre-wrap font-sans text-sm">{generatedSchedule}</pre>
          )}
        </div>
      )}
    </div>
  );
}
