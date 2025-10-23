'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState } from 'react';
import { ArrowLeft, Loader2, Save, Upload } from 'lucide-react';
import type { Institution } from '@/lib/types';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useFirebase } from '@/firebase';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  tipo: z.enum(['colegio', 'universidad'], { required_error: 'Debe seleccionar un tipo.' }),
  logoFile: z.instanceof(File).optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  institution?: Institution | null;
  onClose: () => void;
  onSuccess: (data: Omit<Institution, 'id'>) => Promise<void>;
}

export function InstitutionForm({ institution, onClose, onSuccess }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | undefined>(institution?.logoUrl);
  const { app } = useFirebase();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: institution?.nombre || '',
      tipo: institution?.tipo || 'colegio',
    },
  });

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('logoFile', file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    let logoUrl = institution?.logoUrl;
    
    if (data.logoFile && app) {
      const storage = getStorage(app);
      // Use a timestamp for unique file names to avoid overwrites
      const uniqueFileName = `${Date.now()}-${data.logoFile.name}`;
      const storageRef = ref(storage, `institution-logos/${uniqueFileName}`);
      const snapshot = await uploadBytes(storageRef, data.logoFile);
      logoUrl = await getDownloadURL(snapshot.ref);
    }
    
    await onSuccess({
        nombre: data.nombre,
        tipo: data.tipo,
        logoUrl: logoUrl
    });
    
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
            <CardTitle>{institution ? 'Editar' : 'Crear'} Institución</CardTitle>
            <CardDescription>Completa los detalles de la institución.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24 rounded-lg">
                    <AvatarImage src={logoPreview} className="object-contain" />
                    <AvatarFallback className="rounded-lg">
                        {form.getValues('nombre')?.substring(0, 2).toUpperCase() || 'IN'}
                    </AvatarFallback>
                </Avatar>
                 <div>
                    <Label htmlFor="logo-upload" className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                        <Upload className="mr-2 h-4 w-4" />
                        Subir Logo
                    </Label>
                    <Input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                    <p className="text-xs text-muted-foreground mt-2">PNG, JPG, SVG. Recomendado 100x100px.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="nombre" render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la Institución</FormLabel>
                  <FormControl><Input placeholder="Ej. Universidad del Saber" {...field} /></FormControl>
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
                {institution ? 'Guardar Cambios' : 'Crear Institución'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
