'use client';

// This is now just a shell. The actual dashboard content is in /app/(dashboard)/page.tsx
// and the layout is in /app/(dashboard)/layout.tsx.
// We redirect or show a loading state here.

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return null; // Or a loading spinner
}
