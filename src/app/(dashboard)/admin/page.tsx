'use client';

import AdminDashboard from '@/components/dashboard/admin-dashboard';
import { users } from '@/lib/data';
import type { User } from '@/lib/types';

export default function AdminRootPage() {
  // In a real app, you'd get this from your auth provider
  const user = users.find((u) => u.role === 'admin') as User;
  return <AdminDashboard user={user} />;
}
