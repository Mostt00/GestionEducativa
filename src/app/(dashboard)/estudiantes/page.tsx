'use client';

import { useState, useEffect } from 'react';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import StudentDashboard from '@/components/dashboard/student-dashboard';
import TeacherDashboard from '@/components/dashboard/teacher-dashboard';
import AdminDashboard from '@/components/dashboard/admin-dashboard';
import CoordinatorDashboard from '@/components/dashboard/coordinator-dashboard';
import { usePathname } from 'next/navigation';

// This component now acts as a router for dashboards based on the URL.
// The role switcher logic is primarily in the layout.

export default function DashboardPage() {
  // In a real app, you'd get the user from auth context
  // For now, we simulate this based on a state in the layout.
  // This page will render the student dashboard by default.
  const user = users.find((u) => u.role === 'student') as User;
  
  return <StudentDashboard user={user} />;
}
