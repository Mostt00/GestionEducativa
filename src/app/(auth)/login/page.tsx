'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, collection, getDocs, setDoc, WriteBatch, writeBatch } from 'firebase/firestore';
import type { User } from '@/lib/types';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

const getPathForRole = (role: User['role']) => {
  switch (role) {
    case 'student':
      return '/estudiantes';
    case 'teacher':
      return '/docentes';
    case 'admin':
      return '/admin';
    case 'coordinator':
      return '/coordinadores';
    default:
      return '/login';
  }
};

const loginSchema = z.object({
  email: z
    .string()
    .email('Por favor, introduce un correo electrónico válido.'),
  password: z.string().min(1, 'Por favor, introduce tu contraseña.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const adminCreatorSchema = z.object({
  name: z.string().min(3, 'El nombre es requerido.'),
  email: z.string().email('Por favor, introduce un correo electrónico válido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

type AdminCreatorFormValues = z.infer<typeof adminCreatorSchema>;

function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { auth, user: authUser } = useAuth();
  const firestore = useFirestore();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  
  useEffect(() => {
    if (authUser && firestore) {
      const userDocRef = doc(firestore, 'users', authUser.uid);
      getDoc(userDocRef).then((docSnap) => {
        if (docSnap.exists()) {
          const user = docSnap.data() as User;
          const path = getPathForRole(user.role);
          router.replace(path);
        }
      });
    }
  }, [authUser, firestore, router]);

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    if (!auth || !firestore) {
      toast({ variant: 'destructive', title: 'Error de configuración', description: 'Servicios de Firebase no disponibles.' });
      setIsLoading(false);
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      // Redirection is handled by the useEffect above
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error de autenticación', description: 'El correo o la contraseña son incorrectos.' });
      setIsLoading(false);
    }
  };

  return (
     <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <Shield className="h-12 w-12 text-primary" />
          <h1 className="mt-4 font-headline text-3xl font-bold">Campus Hub</h1>
          <p className="text-muted-foreground">Inicia sesión para acceder a tu panel.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel>Correo Electrónico</FormLabel>
                <FormControl><Input placeholder="tu@email.com" {...field} disabled={isLoading} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="password" render={({ field }) => (
              <FormItem>
                <FormLabel>Contraseña</FormLabel>
                <FormControl><Input type="password" placeholder="••••••••" {...field} disabled={isLoading} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </Form>
      </div>
  )
}

function EmergencyAdminCreator() {
    const [isCreating, setIsCreating] = useState(false);
    const router = useRouter();
    const { toast } = useToast();
    const { auth } = useAuth();
    const firestore = useFirestore();

    const form = useForm<AdminCreatorFormValues>({
        resolver: zodResolver(adminCreatorSchema),
        defaultValues: { name: '', email: '', password: '' },
    });

    const onSubmit = async (data: AdminCreatorFormValues) => {
        setIsCreating(true);
        if (!auth || !firestore) {
            toast({ variant: 'destructive', title: 'Error de configuración', description: 'Servicios de Firebase no disponibles.' });
            setIsCreating(false);
            return;
        }

        try {
            // 1. Crear el usuario en Firebase Authentication
            const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
            const user = userCredential.user;

            // 2. Crear el documento del usuario en Firestore con el rol de 'admin'
            const userDocRef = doc(firestore, "users", user.uid);
            const userProfile: Omit<User, 'id'> = {
                uid: user.uid,
                name: data.name,
                email: data.email,
                role: 'admin', // Asignar rol de administrador
                photoURL: 'https://p.kindpng.com/picc/s/22-223941_transparent-user-png-samsung-user-icon-png-png.png', // Avatar por defecto
            };
            
            setDoc(userDocRef, userProfile).catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'create',
                    requestResourceData: userProfile,
                });
                errorEmitter.emit('permission-error', permissionError);
             });

            toast({
                title: 'Administrador creado',
                description: 'La cuenta de administrador inicial ha sido creada correctamente.',
            });

            // 3. Redirigir al panel de administración
            router.push('/admin');

        } catch (error: any) {
            const description = error.code === 'auth/email-already-in-use' 
                ? 'Este correo ya está registrado.'
                : 'Ocurrió un error al crear el usuario. Revisa la consola para más detalles.';
            toast({ variant: 'destructive', title: 'Error de creación', description });
            setIsCreating(false);
        }
    }

    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle>Crear Administrador Inicial</CardTitle>
                <CardDescription>No se han encontrado usuarios en el sistema. Crea la primera cuenta de administrador para empezar.</CardDescription>
            </CardHeader>
            <CardContent>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre Completo</FormLabel>
                                <FormControl><Input placeholder="Administrador" {...field} disabled={isCreating} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Correo Electrónico</FormLabel>
                                <FormControl><Input type="email" placeholder="admin@institucion.com" {...field} disabled={isCreating} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="password" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Contraseña</FormLabel>
                                <FormControl><Input type="password" placeholder="••••••••" {...field} disabled={isCreating} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <Button type="submit" className="w-full" disabled={isCreating}>
                            {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Crear Administrador'}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}

export default function LoginPage() {
  const [isChecking, setIsChecking] = useState(true);
  const [usersExist, setUsersExist] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    // Wait until firestore is initialized
    if (!firestore) {
      return;
    }

    const checkUsers = async () => {
      try {
        const usersCollection = collection(firestore, 'users');
        const snapshot = await getDocs(usersCollection);
        setUsersExist(!snapshot.empty);
      } catch (error) {
        console.error("Error checking for users:", error);
        // In case of permission error (which happens on a fresh DB),
        // we assume no users exist to show the emergency creator.
        setUsersExist(false);
      } finally {
        setIsChecking(false);
      }
    };

    checkUsers();
  }, [firestore]);


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      {isChecking ? (
         <div className="space-y-4 text-center">
             <Loader2 className="h-8 w-8 animate-spin mx-auto" />
             <p className="text-muted-foreground">Verificando estado del sistema...</p>
         </div>
      ) : usersExist ? (
        <LoginForm />
      ) : (
        <EmergencyAdminCreator />
      )}
    </div>
  );
}
