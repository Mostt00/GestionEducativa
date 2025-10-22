'use client';
import React from 'react';
import { usePathname } from 'next/navigation';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import { ThemeProvider } from 'next-themes';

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
  const pathname = usePathname();
  const role = getRoleFromPathname(pathname);
  const user = users.find((u) => u.role === role) as User;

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
