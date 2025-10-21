'use client';

import { useState, useEffect } from 'react';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import StudentDashboard from '@/components/dashboard/student-dashboard';
import AdminDashboard from '@/components/dashboard/admin-dashboard';
import TeacherDashboard from '@/components/dashboard/teacher-dashboard';
import CoordinatorDashboard from '@/components/dashboard/coordinator-dashboard';

export default function DashboardPage() {
  // This state is managed in the layout, but we need a user object here for the dashboards
  // Let's find the student user by default for the initial render of the dashboard page
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const studentUser = users.find((u) => u.role === 'student');
    if (studentUser) {
      setUser(studentUser);
    }
  }, []);

  if (!user) {
    return null; // Or a loading spinner
  }

  // The actual dashboard rendered is determined by the role in the layout state.
  // For the main page, we can just render the student dashboard as a default.
  return <StudentDashboard user={user} />;
}
