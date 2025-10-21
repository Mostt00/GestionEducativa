'use client';
import React from 'react';
import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import type { Role, User, CalendarEvent } from '@/lib/types';
import { users, studentCalendar } from '@/lib/data';
import { ThemeProvider } from 'next-themes';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [role, setRole] = useState<Role>('student');
  const user = users.find((u) => u.role === role) as User;
  
  // The props passing via cloneElement is removed as it's not reliable.
  // Child pages that need user data will get it from the context or another state management solution.
  // For now, the user object is passed directly to components that need it, like DashboardLayout.

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <DashboardLayout user={user} setRole={setRole}>
        {children}
      </DashboardLayout>
    </ThemeProvider>
  );
}
