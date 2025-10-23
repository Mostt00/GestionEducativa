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
  const [userLoading, setUserLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  
  useEffect(() => {
    // If Firebase Auth is still loading, do nothing.
    if (authLoading) {
      return;
    }
    
    // If Auth is done and there's no user, redirect to login and stop.
    if (!firebaseUser) {
      router.replace('/login');
      return;
    }

    // If there is a Firebase user but we don't have their profile yet, fetch it.
    if (firestore && !appUser) {
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      getDoc(userDocRef).then((userDoc) => {
        if (userDoc.exists()) {
          const userWithRole = { id: userDoc.id, ...userDoc.data() } as User;
          setAppUser(userWithRole);

          // Once we have the profile, check if the current path is correct for the role
          const roleFromPath = getRoleFromPathname(pathname);
          if (roleFromPath && userWithRole.role !== roleFromPath) {
            const correctPath = getPathForRole(userWithRole.role);
            router.replace(correctPath);
          }
        } else {
          // Auth session exists, but no user profile. This is an invalid state.
          console.error("No user profile found for UID:", firebaseUser.uid);
          router.replace('/login');
        }
      }).catch(err => {
        console.error("Error fetching user profile:", err);
        router.replace('/login');
      }).finally(() => {
        setUserLoading(false);
      });
    } else if (appUser) {
        // If we already have the user profile, just ensure the loading state is false
        setUserLoading(false);
    }

  }, [firebaseUser, authLoading, firestore, router, appUser, pathname]);


  // Show a loading screen while auth is processing or the user profile is being fetched.
  if (authLoading || userLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Verificando acceso...</p>
      </div>
    );
  }
  
  // If after all checks there is no appUser, it means something is wrong (e.g. redirecting to login),
  // so we render a loading state to prevent flashing the dashboard content.
  if (!appUser) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Redirigiendo...</p>
      </div>
    );
  }

  // If we have the user and the path is correct, render the dashboard.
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
