'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState } from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { BaseSubject } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  area: z.string().min(3, 'El área es requerida.'),
  tipo: z.enum(['colegio', 'universidad'], { required_error: 'Debe seleccionar un tipo.' }),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  subject?: BaseSubject | null;
  onClose: () => void;
  onSuccess: (data: FormValues) => void;
}

export function BaseSubjectForm({ subject, onClose, onSuccess }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: subject?.nombre || '',
      area: subject?.area || '',
      tipo: subject?.tipo || 'colegio',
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
            <CardTitle>{subject ? 'Editar' : 'Crear'} Materia Base</CardTitle>
            <CardDescription>Completa los detalles de la materia.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="nombre" render={({ field }) => (
                <FormItem>
                    <FormLabel>Nombre de la Materia</FormLabel>
                    <FormControl><Input placeholder="Ej. Cálculo Diferencial" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
                )} />

                <div className="space-y-2">
                    <Label>Código</Label>
                    <Input value={subject?.codigo || 'Se generará automáticamente'} disabled />
                </div>

                <FormField control={form.control} name="area" render={({ field }) => (
                <FormItem>
                    <FormLabel>Área de Conocimiento</FormLabel>
                    <FormControl><Input placeholder="Ej. Matemáticas" {...field} /></FormControl>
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
                {subject ? 'Guardar Cambios' : 'Crear Materia'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
