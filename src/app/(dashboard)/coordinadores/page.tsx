'use client';

import { useEffect, useState } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { User } from '@/lib/types';
import CoordinatorDashboard from '@/components/dashboard/coordinator-dashboard';

export default function CoordinatorRootPage() {
  const { user: firebaseUser, loading: authLoading } = useAuth();
  const firestore = useFirestore();
  const [appUser, setAppUser] = useState<User | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && firebaseUser && firestore) {
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      getDoc(userDocRef).then((docSnap) => {
        if (docSnap.exists()) {
          setAppUser({ id: docSnap.id, ...docSnap.data() } as User);
        }
        setUserLoading(false);
      });
    } else if (!authLoading && !firebaseUser) {
      setUserLoading(false);
    }
  }, [authLoading, firebaseUser, firestore]);

  if (authLoading || userLoading) {
    return <div className="flex h-full w-full items-center justify-center"><p>Cargando panel de coordinador...</p></div>;
  }
  
  if (!appUser) {
    return <div className="flex h-full w-full items-center justify-center"><p>No se pudo cargar la información del usuario.</p></div>;
  }

  return <CoordinatorDashboard user={appUser} />;
}
