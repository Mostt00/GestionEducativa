'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import type { User } from '@/lib/types';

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

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { auth, user: authUser, loading: authLoading } = useAuth();
  const firestore = useFirestore();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  
  // Redirect if user is already logged in
  useEffect(() => {
    if (!authLoading && authUser && firestore) {
      const userDocRef = doc(firestore, 'users', authUser.uid);
      getDoc(userDocRef).then((docSnap) => {
        if (docSnap.exists()) {
          const user = docSnap.data() as User;
          const path = getPathForRole(user.role);
          router.replace(path);
        } else {
            // User exists in Auth but not in Firestore, maybe an error during signup
            // Or they were deleted. For now, we do nothing and let them try to log in,
            // which will fail gracefully. A better UX might sign them out and show a message.
        }
      });
    }
  }, [authUser, authLoading, firestore, router]);

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    if (!auth) {
      toast({ variant: 'destructive', title: 'Error de configuración', description: 'Servicios de Firebase no disponibles.' });
      setIsLoading(false);
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      // The useEffect above will handle the redirection upon successful sign-in
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error de autenticación', description: 'El correo o la contraseña son incorrectos.' });
      setIsLoading(false);
    }
  };

  // Render nothing or a loading spinner while checking auth state
  if (authLoading || authUser) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <p>Cargando...</p>
        </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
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
    </div>
  );
}
