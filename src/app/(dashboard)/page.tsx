'use client';

import { useState, useEffect } from 'react';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
import StudentDashboard from '@/components/dashboard/student-dashboard';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const studentUser = users.find((u) => u.role === 'student');
    if (studentUser) {
      setUser(studentUser);
    }
  }, []);

  if (!user) {
    return null; // O un spinner de carga
  }

  // El dashboard real renderizado está determinado por el rol en el estado del layout.
  // Para la página principal, simplemente renderizamos el dashboard del estudiante.
  return <StudentDashboard user={user} />;
}
