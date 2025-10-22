'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState } from 'react';
import { ArrowLeft, Loader2, Save, Upload } from 'lucide-react';
import type { User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { createUser, updateUser } from '@/lib/user-actions';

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  email: z.string().email('Por favor, introduce un correo electrónico válido.'),
  password: z.string().optional(),
  role: z.enum(['student', 'teacher', 'coordinator', 'admin']),
  studentType: z.enum(['colegio', 'universidad']).optional(),
  grade: z.string().optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  birthDate: z.string().optional(),
  photoFile: z.instanceof(File).optional(),
}).refine(data => {
    // For new users (who don't have an 'id' from the original user object), password is required.
    // We check for user.id by looking outside the schema data.
    // This is a bit of a workaround because the user object is not part of the form data.
    if (!('id' in (data as any)) && (!data.password || data.password.length < 6)) {
        return false;
    }
    return true;
}, {
    message: "La contraseña es requerida y debe tener al menos 6 caracteres para usuarios nuevos.",
    path: ["password"],
});


type FormValues = z.infer<typeof formSchema> & { id?: string };

interface UserFormProps {
  user?: User | null;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

const collegeGrades = Array.from({ length: 11 }, (_, i) => `${i + 1}`);
const universitySemesters = Array.from({ length: 10 }, (_, i) => `${i + 1}º Semestre`);


export function UserForm({ user, onClose, onSuccess }: UserFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(user?.photoURL);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: user?.uid,
      name: user?.name || '',
      email: user?.email || '',
      role: user?.role || 'student',
      studentType: user?.studentType,
      grade: user?.grade || '',
      department: user?.department || '',
      phone: user?.phone || '',
      address: user?.address || '',
      birthDate: user?.birthDate || '',
    },
  });

  const selectedRole = form.watch('role');
  const studentType = form.watch('studentType');

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('photoFile', file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    try {
      let result;
      const finalData = { ...data };
      if (data.role !== 'student') {
        finalData.studentType = undefined;
        finalData.grade = undefined;
      }
      if (data.role === 'student' && data.studentType === 'colegio') {
         finalData.grade = `${data.grade}`;
      }


      if (user) {
        result = await updateUser(user.id, finalData);
        toast({ title: 'Usuario actualizado', description: `Los datos de ${data.name} se han actualizado.` });
      } else {
        result = await createUser(finalData);
        toast({ title: 'Usuario creado', description: `${data.name} ha sido añadido al sistema.` });
      }
      onSuccess(result as User);
    } catch (error: any) {
      console.error('Error saving user:', error);
      toast({
        variant: 'destructive',
        title: 'Error al guardar',
        description: error.message || 'Ocurrió un error inesperado.',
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
                <CardTitle>{user ? 'Editar Usuario' : 'Crear Nuevo Usuario'}</CardTitle>
                <CardDescription>{user ? `Actualiza el perfil de ${user.name}.` : 'Añade un nuevo miembro a la comunidad.'}</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24">
                    <AvatarImage src={avatarPreview} />
                    <AvatarFallback>{form.getValues('name')?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                </Avatar>
                 <div>
                    <Label htmlFor="picture-upload" className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                        <Upload className="mr-2 h-4 w-4" />
                        Subir Foto
                    </Label>
                    <Input id="picture-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    <p className="text-xs text-muted-foreground mt-2">PNG, JPG, GIF hasta 1MB.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Nombre Completo</FormLabel>
                        <FormControl><Input placeholder="John Doe" {...field} value={field.value || ''} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Correo Electrónico</FormLabel>
                        <FormControl><Input type="email" placeholder="john.doe@example.com" {...field} disabled={!!user} value={field.value || ''} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                {!user && (
                    <FormField control={form.control} name="password" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Contraseña</FormLabel>
                            <FormControl><Input type="password" placeholder="••••••••" {...field} value={field.value || ''} /></FormControl>
                            <FormDescription>Mínimo 6 caracteres.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )} />
                )}

                <FormField control={form.control} name="role" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Rol</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un rol" /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="student">Estudiante</SelectItem>
                            <SelectItem value="teacher">Profesor</SelectItem>
                            <SelectItem value="coordinator">Coordinador</SelectItem>
                            <SelectItem value="admin">Administrador</SelectItem>
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />

                {selectedRole === 'student' && (
                  <>
                    <FormField control={form.control} name="studentType" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Tipo de Estudiante</FormLabel>
                          <Select onValueChange={(value) => { field.onChange(value); form.setValue('grade', ''); }} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el tipo" /></SelectTrigger></FormControl>
                          <SelectContent>
                              <SelectItem value="colegio">Colegio</SelectItem>
                              <SelectItem value="universidad">Universidad</SelectItem>
                          </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                    )} />

                    {studentType === 'colegio' && (
                      <FormField control={form.control} name="grade" render={({ field }) => (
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

                    {studentType === 'universidad' && (
                      <FormField control={form.control} name="grade" render={({ field }) => (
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


                {(selectedRole === 'teacher' || selectedRole === 'coordinator') && (
                     <FormField control={form.control} name="department" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Departamento/Área</FormLabel>
                            <FormControl><Input placeholder="ej. Ciencias de la Computación" {...field} value={field.value || ''} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                )}

                <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Teléfono</FormLabel>
                        <FormControl><Input type="tel" placeholder="+1 234 567 890" {...field} value={field.value || ''} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                <FormField control={form.control} name="birthDate" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Fecha de Nacimiento</FormLabel>
                        <FormControl><Input type="date" {...field} value={field.value || ''} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                 <FormField control={form.control} name="address" render={({ field }) => (
                    <FormItem className="md:col-span-2">
                        <FormLabel>Dirección</FormLabel>
                        <FormControl><Input placeholder="123 Main St, Anytown, USA" {...field} value={field.value || ''} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

            </div>

            <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancelar</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    {user ? 'Guardar Cambios' : 'Crear Usuario'}
                </Button>
            </div>

          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
