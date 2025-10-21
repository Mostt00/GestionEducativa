'use client';

import { useState } from 'react';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import StudentDashboard from '@/components/dashboard/student-dashboard';
import TeacherDashboard from '@/components/dashboard/teacher-dashboard';
import AdminDashboard from '@/components/dashboard/admin-dashboard';
import CoordinatorDashboard from '@/components/dashboard/coordinator-dashboard';

export default function Home() {
  const [role, setRole] = useState<Role>('student');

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
        return <p>Panel no encontrado para este rol.</p>;
    }
  };

  return (
    <DashboardLayout user={user} setRole={setRole}>
      {renderDashboard()}
    </DashboardLayout>
  );
}
