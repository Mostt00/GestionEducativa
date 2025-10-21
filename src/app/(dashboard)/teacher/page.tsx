'use client';

import TeacherDashboard from '@/components/dashboard/teacher-dashboard';
import { users } from '@/lib/data';
import type { User } from '@/lib/types';

export default function TeacherRootPage() {
  // In a real app, you'd get this from your auth provider
  const user = users.find((u) => u.role === 'teacher') as User;
  return <TeacherDashboard user={user} />;
}
