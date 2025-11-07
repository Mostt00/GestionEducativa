
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Loader2, Save, Upload } from 'lucide-react';
import type { User, Institution, Sede, Program, UserData, AcademicPeriod } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { createUser, updateUser } from '@/lib/user-actions';
import { useFirestore } from '@/firebase';
import { getDocs, collection, query, where } from 'firebase/firestore';
import { departmentOptions } from '@/lib/departments';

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

const formSchema = (isEditing: boolean) => z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  email: z.string().email('Por favor, introduce un correo electrónico válido.'),
  password: z.string().optional(),
  role: z.enum(['student', 'teacher', 'coordinator', 'admin']),
  grade: z.string().optional(),
  semestre: z.string().optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  birthDate: z.string().optional(),
  photoFile: z.instanceof(File).optional(),
  institutionId: z.string().optional(),
  sedeId: z.string().optional(),
  programaId: z.string().optional(),
  periodoId: z.string().optional(),
}).refine(data => {
    if (!isEditing && (!data.password || data.password.length < 6)) {
        return false;
    }
    return true;
}, {
    message: "La contraseña es requerida y debe tener al menos 6 caracteres para usuarios nuevos.",
    path: ["password"],
}).refine(data => {
    if (data.role === 'student' || data.role === 'coordinator') {
        return !!data.institutionId && !!data.sedeId;
    }
    return true;
}, {
    message: "La institución y sede son requeridas para estudiantes y coordinadores.",
    path: ["sedeId"], // Show error under the last field in the group
}).refine(data => {
    if (data.role === 'student') {
        return !!data.programaId;
    }
    return true;
}, {
    message: "El programa es requerido para estudiantes.",
    path: ["programaId"],
});


type FormValues = z.infer<ReturnType<typeof formSchema>> & { id?: string };

interface UserFormProps {
  user?: User | null;
  onClose: () => void;
  onSuccess: (user?: User) => void;
}

const universitySemesters = Array.from({ length: 10 }, (_, i) => String(i + 1));


export function UserForm({ user, onClose, onSuccess }: UserFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(user?.photoURL);
  
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [periods, setPeriods] = useState<AcademicPeriod[]>([]);

  const isEditing = !!user;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema(isEditing)),
    defaultValues: {
      id: user?.uid,
      name: user?.name || '',
      email: user?.email || '',
      role: user?.role || 'student',
      grade: user?.grade || '',
      semestre: user?.semestre || '',
      department: user?.department || '',
      phone: user?.phone || '',
      address: user?.address || '',
      birthDate: user?.birthDate || '',
      institutionId: user?.institutionId || undefined,
      sedeId: user?.sedeId || undefined,
      programaId: user?.programaId || undefined,
      periodoId: user?.periodoId || undefined,
    },
  });

  const selectedRole = form.watch('role');
  const selectedInstitutionId = form.watch('institutionId');
  const selectedSedeId = form.watch('sedeId');

  const selectedInstitution = useMemo(() => {
    return institutions.find(inst => inst.id === selectedInstitutionId);
  }, [institutions, selectedInstitutionId]);

  // Fetch initial data for dropdowns
  useEffect(() => {
    if (!firestore) return;

    const fetchInitialData = async () => {
        const instSnap = await getDocs(collection(firestore, 'institutions'));
        setInstitutions(instSnap.docs.map(d => ({ id: d.id, ...d.data() } as Institution)));
    };
    fetchInitialData();
  }, [firestore]);

  // Fetch related data when institution changes
  useEffect(() => {
    if (!firestore || !selectedInstitutionId) {
        setSedes([]);
        setPrograms([]);
        setPeriods([]);
        return;
    };
    const fetchRelatedData = async () => {
        const sedesQuery = query(collection(firestore, `institutions/${selectedInstitutionId}/sedes`));
        const sedesSnap = await getDocs(sedesQuery);
        setSedes(sedesSnap.docs.map(d => ({ id: d.id, ...d.data() } as Sede)));

        const periodsQuery = query(collection(firestore, `institutions/${selectedInstitutionId}/periodos_academicos`));
        const periodsSnap = await getDocs(periodsQuery);
        setPeriods(periodsSnap.docs.map(d => ({ id: d.id, ...d.data() } as AcademicPeriod)));
    };
    fetchRelatedData();
  }, [firestore, selectedInstitutionId]);

  // Fetch programs when sede changes
  useEffect(() => {
    if (!firestore || !selectedInstitutionId || !selectedSedeId) {
        setPrograms([]);
        return;
    }
    const fetchPrograms = async () => {
        const programsQuery = query(collection(firestore, `institutions/${selectedInstitutionId}/programas`), where('sedeId', '==', selectedSedeId));
        const programsSnap = await getDocs(programsQuery);
        setPrograms(programsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Program)));
    };
    fetchPrograms();
  }, [firestore, selectedInstitutionId, selectedSedeId]);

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
      const finalData: Partial<UserData> = { ...data };

      // Clean up data based on role
      if (data.role === 'admin') {
          finalData.institutionId = undefined;
          finalData.sedeId = undefined;
          finalData.programaId = undefined;
          finalData.periodoId = undefined;
          finalData.grade = undefined;
          finalData.semestre = undefined;
          finalData.department = undefined;
      } else if (data.role === 'teacher') {
          finalData.institutionId = undefined;
          finalData.sedeId = undefined;
          finalData.programaId = undefined;
          finalData.periodoId = undefined;
          finalData.grade = undefined;
          finalData.semestre = undefined;
      } else if (data.role === 'coordinator') {
          finalData.programaId = undefined;
          finalData.periodoId = undefined;
          finalData.grade = undefined;
          finalData.semestre = undefined;
      } else if (data.role === 'student') {
          finalData.department = undefined;
          if (selectedInstitution?.tipo !== 'universidad') {
              finalData.semestre = undefined;
          }
      }

      if (user) {
        await updateUser(user.uid, finalData);
      } else {
        await createUser(finalData as UserData);
      }
      onSuccess();
    } catch (error: any) {
      console.error('Error saving user:', error);
      if (error.code === 'auth/email-already-in-use') {
        toast({
          variant: 'destructive',
          title: 'Error al crear usuario',
          description: 'Este correo electrónico ya está en uso. Por favor, utiliza otro.',
        });
      } else {
        toast({
            variant: 'destructive',
            title: 'Error al guardar',
            description: error.message || 'Ocurrió un error inesperado.',
        });
      }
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
            <div className="flex flex-col sm:flex-row items-center gap-6">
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

                {(selectedRole === 'student' || selectedRole === 'coordinator') && (
                  <>
                    <FormField control={form.control} name="institutionId" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Institución</FormLabel>
                          <Select onValueChange={(value) => { field.onChange(value); form.setValue('sedeId', undefined); form.setValue('programaId', undefined); form.setValue('periodoId', undefined); }} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una institución" /></SelectTrigger></FormControl>
                          <SelectContent>
                              {institutions.map(inst => <SelectItem key={inst.id} value={inst.id}>{inst.nombre}</SelectItem>)}
                          </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="sedeId" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Sede</FormLabel>
                          <Select onValueChange={(value) => { field.onChange(value); form.setValue('programaId', undefined); }} value={field.value} disabled={!selectedInstitutionId || sedes.length === 0}>
                          <FormControl><SelectTrigger><SelectValue placeholder={!selectedInstitutionId ? "Selecciona una institución" : "Selecciona una sede"} /></SelectTrigger></FormControl>
                          <SelectContent>
                              {sedes.map(sede => <SelectItem key={sede.id} value={sede.id}>{sede.nombre}</SelectItem>)}
                          </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                    )} />
                  </>
                )}

                {selectedRole === 'student' && (
                  <>
                    <FormField control={form.control} name="programaId" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Programa</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value} disabled={!selectedSedeId || programs.length === 0}>
                          <FormControl><SelectTrigger><SelectValue placeholder={!selectedSedeId ? "Selecciona una sede" : "Selecciona un programa"} /></SelectTrigger></FormControl>
                          <SelectContent>
                              {programs.map(prog => <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>)}
                          </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="periodoId" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Período Académico</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value} disabled={!selectedInstitutionId || periods.length === 0}>
                            <FormControl><SelectTrigger><SelectValue placeholder={!selectedInstitutionId ? "Selecciona una institución" : "Selecciona un período"} /></SelectTrigger></FormControl>
                            <SelectContent>
                                {periods.map(period => <SelectItem key={period.id} value={period.id}>{period.nombre}</SelectItem>)}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />

                    {selectedInstitution?.tipo === 'universidad' && (
                       <FormField control={form.control} name="semestre" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Semestre</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un semestre" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {universitySemesters.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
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
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecciona un área"/>
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {departmentOptions.map(option => (
                                        <SelectItem key={option} value={option}>{option}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                )}

                <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Teléfono</FormLabel>
                        <FormControl><Input type="tel" placeholder="+57 300 123 4567" {...field} value={field.value || ''} /></FormControl>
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
                        <FormControl><Input placeholder="Carrera 7 # 14-25, Bogotá" {...field} value={field.value || ''} /></FormControl>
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
