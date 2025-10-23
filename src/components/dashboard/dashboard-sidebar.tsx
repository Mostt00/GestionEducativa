'use client';

import {
  BookOpen,
  Briefcase,
  Building,
  Calendar,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Newspaper,
  School,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import type { User } from '@/lib/types';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/firebase';

interface DashboardSidebarProps {
  user: User;
}

const getNavItemsByRole = (role: User['role']) => {
  const basePath = `/${role === 'student' ? 'estudiantes' : role === 'teacher' ? 'docentes' : role === 'coordinator' ? 'coordinadores' : 'admin' }`;

  const commonItems = [
    { href: `${basePath}/calendario`, label: 'Calendario', icon: Calendar },
    { href: `${basePath}/configuracion`, label: 'Configuración', icon: Settings },
  ];

  switch (role) {
    case 'student':
      return [
        { href: '/estudiantes', label: 'Panel', icon: LayoutDashboard },
        { href: '/estudiantes/cursos', label: 'Cursos', icon: BookOpen },
        { href: '/estudiantes/calificaciones', label: 'Calificaciones', icon: GraduationCap },
        { href: '/estudiantes/finanzas', label: 'Finanzas', icon: CreditCard },
        ...commonItems,
      ];
    case 'teacher':
      return [
        { href: '/docentes', label: 'Panel', icon: LayoutDashboard },
        { href: '/docentes/cursos', label: 'Gestión de Cursos', icon: BookOpen },
        { href: '/docentes/calificaciones', label: 'Libro de Calificaciones', icon: GraduationCap },
        ...commonItems,
      ];
    case 'admin':
      return [
        { href: '/admin', label: 'Panel', icon: LayoutDashboard },
        { href: '/admin/usuarios', label: 'Gestión de Usuarios', icon: Users },
        { href: '/admin/cursos', label: 'Gestión de Cursos', icon: BookOpen },
        { href: '/admin/noticias', label: 'Gestión de Noticias', icon: Newspaper },
        { href: '/admin/configuracion-institucional', label: 'Config. Institucional', icon: School },
        { href: '/admin/analiticas', label: 'Analíticas', icon: Briefcase },
        ...commonItems,
      ];
    case 'coordinator':
      return [
        { href: '/coordinadores', label: 'Panel', icon: LayoutDashboard },
        { href: '/coordinadores/curriculo', label: 'Currículo', icon: BookOpen },
        { href: '/coordinadores/asignaciones', label: 'Asignaciones', icon: Users },
        ...commonItems,
      ];
    default:
      return [
        { href: '/estudiantes', label: 'Panel', icon: LayoutDashboard },
        ...commonItems,
      ];
  }
};

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  const navItems = getNavItemsByRole(user.role);
  const { state } = useSidebar();
  const pathname = usePathname();
  const { auth } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/login');
    }
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-3 p-2">
          <Shield className="h-8 w-8 text-primary" />
          {state === 'expanded' && <span className="font-headline text-xl font-semibold">Campus Hub</span>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <Link href={item.href}>
                <SidebarMenuButton
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label }}
                >
                  <item.icon />
                  {state === 'expanded' && <span>{item.label}</span>}
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
         <SidebarMenu>
          <SidebarMenuItem>
             <SidebarMenuButton onClick={handleSignOut}>
               <LogOut />
               {state === 'expanded' && <span>Cerrar Sesión</span>}
             </SidebarMenuButton>
           </SidebarMenuItem>
           {state === 'expanded' && <SidebarMenuItem>
            <div className="w-full p-2">
              <div className="flex items-center gap-3 rounded-lg bg-muted p-2">
                <Avatar className="h-10 w-10">
                   <AvatarImage src={user.photoURL} alt={user.name} className="object-cover" />
                   <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="overflow-hidden">
                  <p className="truncate font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
            </div>
          </SidebarMenuItem>}
         </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
