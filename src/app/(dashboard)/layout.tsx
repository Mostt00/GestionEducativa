'use client';
import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import type { Role, User } from '@/lib/types';
import { ThemeProvider } from 'next-themes';
import { useAuth, useFirestore } from '@/firebase';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';
import { doc, getDoc } from 'firebase/firestore';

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
  const firestore = useFirestore();
  const [appUser, setAppUser] = useState<User | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  
  useEffect(() => {
    if (loading) return; // Wait for Firebase Auth to be ready
    if (!firebaseUser || !firestore) {
      setUserLoading(false);
      return;
    };

    const fetchUserData = async () => {
      setUserLoading(true);
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        setAppUser({ id: userDoc.id, ...userDoc.data() } as User);
      } else {
        // This case might happen if the Firestore document was deleted
        // but the auth session still exists.
        console.error("No user profile found in Firestore for UID:", firebaseUser.uid);
        setAppUser(null);
        // Optional: sign out and redirect
        // await auth.signOut();
        // router.push('/login');
      }
      setUserLoading(false);
    };

    fetchUserData();

  }, [firebaseUser, firestore, loading, router]);


  if (loading || userLoading || !firebaseUser || !appUser) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }
  
  const roleFromPath = getRoleFromPathname(pathname);
  if (appUser.role !== roleFromPath) {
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
      <DashboardLayout user={appUser}>
        {children}
      </DashboardLayout>
    </ThemeProvider>
  );
}
