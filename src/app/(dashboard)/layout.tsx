'use client';
import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import type { Role, User } from '@/lib/types';
import { ThemeProvider } from 'next-themes';
import { useAuth, useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

const getRoleFromPathname = (pathname: string): Role | null => {
  if (pathname.startsWith('/docentes')) return 'teacher';
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/coordinadores')) return 'coordinator';
  if (pathname.startsWith('/estudiantes')) return 'student';
  return null;
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user: firebaseUser, loading: authLoading } = useAuth();
  const firestore = useFirestore();
  const [appUser, setAppUser] = useState<User | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  
  useEffect(() => {
    // Wait for Firebase Auth to be ready
    if (authLoading) return;
    
    // If auth is done and there's no user, redirect to login
    if (!firebaseUser) {
      router.replace('/login');
      return;
    }

    // If user is authenticated, fetch their Firestore profile
    if (firestore) {
      setUserLoading(true);
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      getDoc(userDocRef).then((userDoc) => {
        if (userDoc.exists()) {
          setAppUser({ id: userDoc.id, ...userDoc.data() } as User);
        } else {
          // Auth session exists, but no user profile in Firestore.
          // This is an inconsistent state, redirect to login.
          console.error("No user profile found in Firestore for UID:", firebaseUser.uid);
          router.replace('/login');
        }
      }).finally(() => {
        setUserLoading(false);
      });
    }

  }, [firebaseUser, authLoading, firestore, router]);


  // Show loading state while auth or user profile is being fetched
  if (authLoading || userLoading || !appUser) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Verificando acceso...</p>
      </div>
    );
  }
  
  // Verify that the user's role matches the dashboard they are trying to access
  const roleFromPath = getRoleFromPathname(pathname);
  if (roleFromPath && appUser.role !== roleFromPath) {
    // If roles mismatch, redirect them to their correct dashboard
    const correctPath = {
      'admin': '/admin',
      'teacher': '/docentes',
      'coordinator': '/coordinadores',
      'student': '/estudiantes'
    }[appUser.role];
    router.replace(correctPath);
    
    // Show a loading state while redirecting
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Redirigiendo a tu panel...</p>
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
      <DashboardLayout user={appUser}>
        {children}
      </DashboardLayout>
    </ThemeProvider>
  );
}
