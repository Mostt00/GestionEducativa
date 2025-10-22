'use client';

import {
  BookOpen,
  Briefcase,
  Calendar,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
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
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

interface DashboardSidebarProps {
  user: User;
}

const getNavItemsByRole = (role: User['role']) => {
  const commonItems = [
    { href: '/estudiantes/calendar', label: 'Calendario', icon: Calendar },
    { href: '/estudiantes/settings', label: 'Configuración', icon: Settings },
  ];
   const studentCommonItems = [
    { href: `/${role === 'student' ? 'estudiantes' : role}/calendar`, label: 'Calendario', icon: Calendar },
    { href: `/${role === 'student' ? 'estudiantes' : role}/settings`, label: 'Configuración', icon: Settings },
  ];

  switch (role) {
    case 'student':
      return [
        { href: '/estudiantes', label: 'Panel', icon: LayoutDashboard },
        { href: '/estudiantes/courses', label: 'Cursos', icon: BookOpen },
        { href: '/estudiantes/grades', label: 'Calificaciones', icon: GraduationCap },
        { href: '/estudiantes/finances', label: 'Finanzas', icon: CreditCard },
        ...commonItems,
      ];
    case 'teacher':
      return [
        { href: '/docentes', label: 'Panel', icon: LayoutDashboard },
        { href: '/docentes/courses', label: 'Gestión de Cursos', icon: BookOpen },
        { href: '/docentes/grades', label: 'Libro de Calificaciones', icon: GraduationCap },
        ...studentCommonItems,
      ];
    case 'admin':
      return [
        { href: '/admin', label: 'Panel', icon: LayoutDashboard },
        { href: '/admin/users', label: 'Gestión de Usuarios', icon: Users },
        { href: '/admin/courses', label: 'Gestión de Cursos', icon: BookOpen },
        { href: '/admin/analytics', label: 'Analíticas', icon: Briefcase },
        ...studentCommonItems,
      ];
    case 'coordinator':
      return [
        { href: '/coordinadores', label: 'Panel', icon: LayoutDashboard },
        { href: '/coordinadores/curriculum', label: 'Currículo', icon: BookOpen },
        { href: '/coordinadores/assignments', label: 'Asignaciones', icon: Users },
        ...studentCommonItems,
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
  const avatar = PlaceHolderImages.find((img) => img.id === user.avatarId);
  const { state } = useSidebar();
  const pathname = usePathname();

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
             <Link href="#">
                <SidebarMenuButton>
                  <LogOut />
                  {state === 'expanded' && <span>Cerrar Sesión</span>}
                </SidebarMenuButton>
              </Link>
           </SidebarMenuItem>
           {state === 'expanded' && <SidebarMenuItem>
            <div className="w-full p-2">
              <div className="flex items-center gap-3 rounded-lg bg-muted p-2">
                <Avatar className="h-10 w-10">
                   <AvatarImage src={avatar?.imageUrl} alt={user.name} />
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
