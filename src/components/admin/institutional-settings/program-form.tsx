'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState } from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { Program, Sede } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const formSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  sedeId: z.string({ required_error: 'Debe seleccionar una sede.' }),
  tipo: z.enum(['colegio', 'universidad'], { required_error: 'Debe seleccionar un tipo.' }),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  program?: Program | null;
  sedes: Sede[];
  onClose: () => void;
  onSuccess: (data: FormValues) => void;
}

export function ProgramForm({ program, sedes, onClose, onSuccess }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: program?.nombre || '',
      sedeId: program?.sedeId,
      tipo: program?.tipo,
    },
  });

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
            <CardTitle>{program ? 'Editar' : 'Crear'} Programa Académico</CardTitle>
            <CardDescription>Completa los detalles del programa.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField control={form.control} name="nombre" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del Programa</FormLabel>
                <FormControl><Input placeholder="Ej. Ingeniería de Sistemas" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="sedeId" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Sede</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una sede" /></SelectTrigger></FormControl>
                        <SelectContent>
                        {sedes.map(sede => (
                            <SelectItem key={sede.id} value={sede.id}>{sede.nombre}</SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )} />

                <FormField control={form.control} name="tipo" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Tipo</FormLabel>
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
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {program ? 'Guardar Cambios' : 'Crear Programa'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
