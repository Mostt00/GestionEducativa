'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/firebase';

const publicRoutes = ['/login'];

export function useAuthRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) {
      return; // Wait until loading is complete
    }

    const isPublic = publicRoutes.includes(pathname);

    // If there's no user and they're not on a public page, redirect to login
    if (!user && !isPublic) {
      router.push('/login');
      return;
    }

    // If there is a user and they are on the login page, redirect them away.
    // The logic to redirect to the correct dashboard is now handled in the login page itself.
    if (user && isPublic) {
      // We don't know the role here, so we redirect to a safe default page.
      // The layout for that page will then handle the final role-based redirection.
      router.push('/');
    }

  }, [user, loading, router, pathname]);

  return { user, loading };
}
