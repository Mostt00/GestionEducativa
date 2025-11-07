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


export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user: firebaseUser, loading: authLoading } = useAuth();
  const firestore = useFirestore();
  const [appUser, setAppUser] = useState<User | null>(null);
  const [status, setStatus] = useState<'loading' | 'redirecting' | 'authorized'>('loading');
  const pathname = usePathname();
  const router = useRouter();
  
  useEffect(() => {
    // 1. Wait for Firebase Auth to finish loading.
    if (authLoading) {
      setStatus('loading');
      return;
    }
    
    // 2. If Auth is done and there's no user, redirect to login.
    if (!firebaseUser) {
      setStatus('redirecting');
      router.replace('/login');
      return;
    }

    // 3. If Auth user exists, but we don't have the Firestore profile yet, fetch it.
    if (firestore && firebaseUser && !appUser) {
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      getDoc(userDocRef).then((userDoc) => {
        if (userDoc.exists()) {
          // 4. Firestore profile found, store it.
          setAppUser({ id: userDoc.id, ...userDoc.data() } as User);
        } else {
          // 5. No Firestore profile. Invalid state. Log out and redirect.
          console.error("Auth session exists, but no user profile found for UID:", firebaseUser.uid);
          firebaseUser.auth.signOut().then(() => {
            router.replace('/login');
          });
        }
      }).catch(err => {
        console.error("Error fetching user profile:", err);
        firebaseUser.auth.signOut().then(() => {
          router.replace('/login');
        });
      });
    }
    
    // 6. If we have both Auth user and Firestore profile, authorize or redirect.
    if (firebaseUser && appUser) {
        const roleFromPath = getRoleFromPathname(pathname);
        const correctPath = getPathForRole(appUser.role);

        if (roleFromPath && appUser.role === roleFromPath) {
            // Correct role for the current path. Authorize access.
            setStatus('authorized');
        } else {
            // Incorrect role. Redirect to the correct dashboard.
            setStatus('redirecting');
            router.replace(correctPath);
        }
    }

  }, [firebaseUser, authLoading, firestore, appUser, pathname, router]);

  // Render based on status
  if (status !== 'authorized') {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>{status === 'loading' ? 'Verificando acceso...' : 'Redirigiendo...'}</p>
      </div>
    );
  }

  // Render the dashboard if authorized
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <DashboardLayout user={appUser!}>
        {children}
      </DashboardLayout>
    </ThemeProvider>
  );
}
