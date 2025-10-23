'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState } from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { AcademicPeriod } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const formSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  tipo: z.enum(['colegio', 'universidad'], { required_error: 'Debe seleccionar un tipo.' }),
  divisiones: z.coerce.number().min(1).max(3, 'El número de divisiones debe ser entre 1 y 3.'),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  period?: AcademicPeriod | null;
  onClose: () => void;
  onSuccess: (data: FormValues) => void;
}

export function AcademicPeriodForm({ period, onClose, onSuccess }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: period?.nombre || '',
      tipo: period?.tipo,
      divisiones: period?.divisiones || 1,
    },
  });

  const tipo = form.watch('tipo');

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    await onSuccess(data);
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onClose}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <CardTitle>{period ? 'Editar' : 'Crear'} Periodo Académico</CardTitle>
            <CardDescription>Completa los detalles del periodo.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField control={form.control} name="nombre" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del Periodo</FormLabel>
                <FormControl><Input placeholder="Ej. Periodo 2025-1" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="tipo" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Institución</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="colegio">Colegio</SelectItem>
                      <SelectItem value="universidad">Universidad</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              
              {tipo && (
                <FormField control={form.control} name="divisiones" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tipo === 'universidad' ? 'Número de Cortes' : 'Número de Periodos'}</FormLabel>
                    <Select onValueChange={(val) => field.onChange(Number(val))} defaultValue={String(field.value)}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecciona" /></SelectTrigger></FormControl>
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
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {period ? 'Guardar Cambios' : 'Crear Periodo'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
