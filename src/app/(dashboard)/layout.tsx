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
  const [events, setEvents] = useState<CalendarEvent[]>(studentCalendar);

  // This is a workaround to pass props to children
  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child as React.ReactElement<any>, { events, setEvents, user });
    }
    return child;
  });

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <DashboardLayout user={user} setRole={setRole}>
        {childrenWithProps}
      </DashboardLayout>
    </ThemeProvider>
  );
}
