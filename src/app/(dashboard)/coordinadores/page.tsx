'use client';

import CoordinatorDashboard from '@/components/dashboard/coordinator-dashboard';
import { users }from '@/lib/data';
import type { User } from '@/lib/types';

export default function CoordinatorRootPage() {
  // In a real app, you'd get this from your auth provider
  const user = users.find((u) => u.role === 'coordinator') as User;
  return <CoordinatorDashboard user={user} />;
}
