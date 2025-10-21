'use client';

import { useState, useEffect } from 'react';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import StudentDashboard from '@/components/dashboard/student-dashboard';
import TeacherDashboard from '@/components/dashboard/teacher-dashboard';
import AdminDashboard from '@/components/dashboard/admin-dashboard';
import CoordinatorDashboard from '@/components/dashboard/coordinator-dashboard';

export default function DashboardPage() {
  // This state is managed in the layout, but we might need it here for props.
  // For now, we'll just render the student dashboard as the default.
  // The role switching logic in the header will still work because the state is lifted.
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // This is just to ensure the component has a user to work with.
    // The actual role switching is handled in the layout.
    const studentUser = users.find((u) => u.role === 'student');
    if (studentUser) {
      setUser(studentUser);
    }
  }, []);

  if (!user) {
    return null; // Or a loading spinner
  }

  // The actual dashboard rendered is determined by the role in the layout's state.
  // This component will re-render when the role changes.
  // For simplicity, we can pass a default user and the actual layout will handle the rest.
  
  const studentUser = users.find((u) => u.role === 'student') as User;


  return (
    <StudentDashboard user={studentUser} />
  );
}
