'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import AdminDashboard from '@/components/dashboard/admin-dashboard';
import TeacherDashboard from '@/components/dashboard/teacher-dashboard';
import CoordinatorDashboard from '@/components/dashboard/coordinator-dashboard';
import StudentDashboard from '@/components/dashboard/student-dashboard';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [role, setRole] = useState<Role>('student');
  const user = users.find((u) => u.role === role) as User;

  const renderDashboard = () => {
    switch (role) {
      case 'admin':
        return <AdminDashboard user={user} />;
      case 'teacher':
        return <TeacherDashboard user={user} />;
      case 'coordinator':
        return <CoordinatorDashboard user={user} />;
      case 'student':
        // If it's the student role and we are on the main page, render the dashboard.
        // Otherwise, render the specific page content (children).
        // This is a temporary workaround to show the correct dashboard content.
        // A better solution would involve more robust routing.
        if (children?.valueOf().hasOwnProperty('props') && children.valueOf().hasOwnProperty('child') ) {
            return children;
        }
        return <StudentDashboard user={user} />;
      default:
        return children;
    }
  }

  return (
    <DashboardLayout user={user} setRole={setRole}>
      {children}
    </DashboardLayout>
  );
}
