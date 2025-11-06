'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState } from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { Sede } from '@/lib/types';
import { colombianCities } from '@/lib/colombian-cities';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';


const formSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  direccion: z.string().min(5, 'La dirección es requerida.'),
  ciudad: z.string({ required_error: 'La ciudad es requerida.' }),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  campus?: Sede | null;
  onClose: () => void;
  onSuccess: (data: FormValues) => void;
}

export function CampusForm({ campus, onClose, onSuccess }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: campus?.nombre || '',
      direccion: campus?.direccion || '',
      ciudad: campus?.ciudad || '',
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
            <CardTitle>{campus ? 'Editar' : 'Crear'} Sede</CardTitle>
            <CardDescription>Completa los detalles de la sede o campus.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="nombre" render={({ field }) => (
                <FormItem>
                    <FormLabel>Nombre de la Sede</FormLabel>
                    <FormControl><Input placeholder="Ej. Sede Principal" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
                )} />

                <div className="space-y-2">
                    <Label>Código Interno</Label>
                    <Input value={campus?.codigoInterno || 'Se generará automáticamente'} disabled />
                </div>
            </div>

            <FormField control={form.control} name="direccion" render={({ field }) => (
              <FormItem>
                <FormLabel>Dirección</FormLabel>
                <FormControl><Input placeholder="Ej. Calle 123 #45-67" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="ciudad" render={({ field }) => (
              <FormItem>
                <FormLabel>Ciudad</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecciona una ciudad" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <ScrollArea className="h-72">
                            {colombianCities.map(city => (
                                <SelectItem key={city} value={city}>{city}</SelectItem>
                            ))}
                        </ScrollArea>
                    </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {campus ? 'Guardar Cambios' : 'Crear Sede'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
