'use client';

import { useState, useEffect } from 'react';
import type { User, Role } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, BookOpen, Briefcase, PlusCircle } from 'lucide-react';
import { UserRoleChart, type UserRoleData } from './charts';
import { NewsCarousel } from './news-carousel';
import Link from 'next/link';

interface AdminDashboardProps {
  user: User;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const firestore = useFirestore();
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    courses: 0,
    admins: 0,
    coordinators: 0,
  });

  useEffect(() => {
    if (!firestore) return;

    // Listener for users
    const usersQuery = query(collection(firestore, 'users'));
    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      const userCounts = {
        students: 0,
        teachers: 0,
        admins: 0,
        coordinators: 0,
      };

      snapshot.forEach(doc => {
        const user = doc.data() as User;
        switch (user.role) {
          case 'student':
            userCounts.students++;
            break;
          case 'teacher':
            userCounts.teachers++;
            break;
          case 'admin':
            userCounts.admins++;
            break;
          case 'coordinator':
            userCounts.coordinators++;
            break;
        }
      });
      setStats(prevStats => ({ ...prevStats, ...userCounts }));
    });

    // Listener for courses
    const coursesQuery = query(collection(firestore, 'cursos'));
    const unsubscribeCourses = onSnapshot(coursesQuery, (snapshot) => {
      setStats(prevStats => ({ ...prevStats, courses: snapshot.size }));
    });

    return () => {
      unsubscribeUsers();
      unsubscribeCourses();
    };
  }, [firestore]);


  const statCards = [
    { name: 'Total de Estudiantes', value: stats.students.toString(), icon: Users },
    { name: 'Total de Profesores', value: stats.teachers.toString(), icon: Users },
    { name: 'Total de Cursos', value: stats.courses.toString(), icon: BookOpen },
  ];

  const userRoleChartData: UserRoleData[] = [
    { role: 'Estudiantes', count: stats.students, fill: 'var(--color-chart-1)' },
    { role: 'Profesores', count: stats.teachers, fill: 'var(--color-chart-2)' },
    { role: 'Admins', count: stats.admins, fill: 'var(--color-chart-3)' },
    { role: 'Coordinadores', count: stats.coordinators, fill: 'var(--color-chart-4)' },
  ];


  return (
    <div className="flex flex-col gap-6">
      <NewsCarousel />

      <div className='space-y-6'>
        <div>
          <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Panel de Control del Administrador
          </h2>
          <p className="text-muted-foreground">
            Gestiona y monitorea todo el sistema educativo desde aquí.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((stat) => (
            <Card key={stat.name}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                Resumen del Sistema
              </CardTitle>
              <CardDescription>Distribución de usuarios por roles.</CardDescription>
            </CardHeader>
            <CardContent>
              <UserRoleChart data={userRoleChartData} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
              <CardDescription>Realiza tareas administrativas comunes.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <Button asChild>
                <Link href="/admin/usuarios">
                  <Users className="mr-2 h-4 w-4" />
                  Gestionar Usuarios
                </Link>
              </Button>
              <Button asChild>
                <Link href="/admin/cursos">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Gestionar Cursos
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/admin/noticias">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Añadir Nuevo Anuncio
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
