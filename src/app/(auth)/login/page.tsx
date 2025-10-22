'use client';

import { useState } from 'react';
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
import { useAuth } from '@/firebase'; // Asumiendo que se exporta desde aquí
import { signInWithEmailAndPassword } from 'firebase/auth';

const roleEmails: Record<string, string> = {
  'brayan.estudiante2025@gmail.com': '/estudiantes',
  'profesor.cienciascomputacion@gmail.com': '/docentes',
  'coordinador.proyectos@gmail.com': '/coordinadores',
  'administracion.tecnoalta@gmail.com': '/admin',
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
  const { auth } = useAuth(); // Obtener la instancia de auth

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);

    if (!auth) {
        toast({
            variant: 'destructive',
            title: 'Error de configuración',
            description: 'El servicio de autenticación no está disponible.',
        });
        setIsLoading(false);
        return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );
      const user = userCredential.user;
      
      const path = roleEmails[user.email?.toLowerCase() ?? ''];

      if (path) {
        router.push(path);
      } else {
        await auth.signOut(); // Si el rol no se encuentra, cerramos sesión
        toast({
          variant: 'destructive',
          title: 'Rol no encontrado',
          description: 'Tu usuario es válido pero no tiene un rol asignado.',
        });
        setIsLoading(false);
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error de autenticación',
        description: 'El correo electrónico o la contraseña son incorrectos.',
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <Shield className="h-12 w-12 text-primary" />
          <h1 className="mt-4 font-headline text-3xl font-bold">Campus Hub</h1>
          <p className="text-muted-foreground">
            Inicia sesión para acceder a tu panel.
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correo Electrónico</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="tu@email.com"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contraseña</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </Form>
        <p className="mt-4 px-8 text-center text-sm text-muted-foreground">
            Para crear los usuarios de prueba, ve a tu consola de Firebase Authentication y añádelos con los correos proporcionados y una contraseña de tu elección.
        </p>
      </div>
    </div>
  );
}
