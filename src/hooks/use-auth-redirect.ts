// hooks/useAuthRedirect.ts
'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/firebase';

const roleEmails: Record<string, string> = {
    'brayan.estudiante2025@gmail.com': '/estudiantes',
    'profesor.cienciascomputacion@gmail.com': '/docentes',
    'coordinador.proyectos@gmail.com': '/coordinadores',
    'administracion.tecnoalta@gmail.com': '/admin',
};

const getRolePath = (email: string | null | undefined) => {
    if (!email) return undefined;
    return roleEmails[email.toLowerCase()];
}

export function useAuthRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Si la carga ha terminado y no hay usuario, redirigir a /login
    if (!loading && !user) {
      if (pathname !== '/login') {
        router.push('/login');
      }
      return;
    }

    // Si hay un usuario, comprobamos si está en la página correcta
    if (user) {
      const expectedPath = getRolePath(user.email);
      
      // Si el usuario está en la página de login, redirigirlo a su dashboard
      if (pathname === '/login') {
        router.push(expectedPath || '/'); // Redirige a su dashboard o a la raíz como fallback
        return;
      }
      
      // Si el usuario está en una ruta que no le corresponde (y no es una sub-ruta), redirigir.
      if (expectedPath && !pathname.startsWith(expectedPath)) {
         router.push(expectedPath);
      }
    }
  }, [user, loading, router, pathname]);

  return { user, loading };
}
