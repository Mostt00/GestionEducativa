'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState, useMemo } from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { BaseSubject, Sede, Program, Institution, AcademicPeriod } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  sedeId: z.string({ required_error: 'Debe seleccionar una sede.' }),
  programaId: z.string({ required_error: 'Debe seleccionar un programa.' }),
  periodoId: z.string({ required_error: 'Debe seleccionar un período académico.' }),
  semestre: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  subject?: BaseSubject | null;
  onClose: () => void;
  onSuccess: (data: FormValues) => void;
  sedes: Sede[];
  programs: Program[];
  periods: AcademicPeriod[];
  institutionType: Institution['tipo'];
}

const universitySemesters = Array.from({ length: 10 }, (_, i) => String(i + 1));

export function BaseSubjectForm({ subject, onClose, onSuccess, sedes, programs, periods, institutionType }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: subject?.nombre || '',
      sedeId: subject?.sedeId || undefined,
      programaId: subject?.programaId || undefined,
      periodoId: subject?.periodoId || undefined,
      semestre: subject?.semestre || undefined,
    },
  });

  const selectedSedeId = form.watch('sedeId');

  const filteredPrograms = useMemo(() => {
    if (!selectedSedeId) return [];
    return programs.filter(p => p.sedeId === selectedSedeId);
  }, [selectedSedeId, programs]);

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    const uppercaseData = {
      ...data,
      nombre: data.nombre.toUpperCase(),
    };
    await onSuccess(uppercaseData);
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

                <FormField control={form.control} name="sedeId" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Sede</FormLabel>
                    <Select onValueChange={(value) => { field.onChange(value); form.setValue('programaId', ''); }} value={field.value}>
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
                
                <FormField control={form.control} name="programaId" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Programa</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedSedeId}>
                        <FormControl><SelectTrigger><SelectValue placeholder={!selectedSedeId ? "Selecciona una sede primero" : "Selecciona un programa"} /></SelectTrigger></FormControl>
                        <SelectContent>
                            {filteredPrograms.map(program => (
                                <SelectItem key={program.id} value={program.id}>{program.nombre}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )} />
                
                <FormField control={form.control} name="periodoId" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Período Académico</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un período" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {periods.map(period => (
                                <SelectItem key={period.id} value={period.id}>{period.nombre}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )} />

                {institutionType === 'universidad' && (
                  <FormField control={form.control} name="semestre" render={({ field }) => (
                      <FormItem>
                      <FormLabel>Semestre</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un semestre" /></SelectTrigger></FormControl>
                          <SelectContent>
                              {universitySemesters.map(s => (
                                  <SelectItem key={s} value={s}>{s}</SelectItem>
                              ))}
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
                {subject ? 'Guardar Cambios' : 'Crear Materia'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
