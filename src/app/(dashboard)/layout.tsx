'use client';
import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import { ThemeProvider } from 'next-themes';
import { useAuth } from '@/firebase';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';

const getRoleFromPathname = (pathname: string): Role => {
  if (pathname.startsWith('/docentes')) return 'teacher';
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/coordinadores')) return 'coordinator';
  return 'student';
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user: firebaseUser, loading } = useAuthRedirect();
  const pathname = usePathname();
  const role = getRoleFromPathname(pathname);
  
  // Find the user from mock data based on the authenticated Firebase user's email
  const user = users.find((u) => u.email.toLowerCase() === firebaseUser?.email?.toLowerCase());

  if (loading || !firebaseUser || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }
  
  // Ensure the role from path matches the user's actual role based on email
  if (user.role !== role) {
    // This can happen if a user manually types a URL for another role
    // We could redirect them, but for now we just show a generic loading/error state
    // to prevent showing the wrong dashboard. A better implementation would redirect.
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Verificando acceso...</p>
      </div>
    );
  }

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <DashboardLayout user={user}>
        {children}
      </DashboardLayout>
    </ThemeProvider>
  );
}
