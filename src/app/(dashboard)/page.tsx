'use client';

import { useState } from 'react';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import StudentDashboard from '@/components/dashboard/student-dashboard';
import TeacherDashboard from '@/components/dashboard/teacher-dashboard';
import AdminDashboard from '@/components/dashboard/admin-dashboard';
import CoordinatorDashboard from '@/components/dashboard/coordinator-dashboard';

// This is a client component because it uses useState to manage the role switcher.
// The actual dashboard components can be server or client components.

export default function DashboardPage() {
  const [role, setRole] = useState<Role>('student');
  // In a real app, you'd get this from your auth provider
  const user = users.find((u) => u.role === role) as User;

  const renderDashboard = () => {
    switch (role) {
      case 'student':
        return <StudentDashboard user={user} />;
      case 'teacher':
        return <TeacherDashboard user={user} />;
      case 'admin':
        return <AdminDashboard user={user} />;
      case 'coordinator':
        return <CoordinatorDashboard user={user} />;
      default:
        return <div>Selecciona un rol</div>;
    }
  };

  return <>{renderDashboard()}</>;
}
