'use client';

import {
  Bell,
  LogOut,
  Settings,
  User as UserIcon,
} from 'lucide-react';
import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import Link from 'next/link';
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';

interface DashboardHeaderProps {
  user: User;
}

function UserNav({ user }: { user: User }) {
  const { auth } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/login');
    }
  };
  
  const getBasePath = (role: User['role']) => {
    switch (role) {
        case 'student': return 'estudiantes';
        case 'teacher': return 'docentes';
        case 'admin': return 'admin';
        case 'coordinator': return 'coordinadores';
        default: return '';
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.photoURL} alt={user.name} data-ai-hint="person portrait" className="object-cover" />
            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <UserIcon className="mr-2 h-4 w-4" />
          <span>Perfil</span>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/${getBasePath(user.role)}/configuracion`} className='flex items-center w-full'>
            <Settings className="mr-2 h-4 w-4" />
            <span>Configuración</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Cerrar sesión</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const getTitle = () => {
    const name = user.name ? `, ${user.name.split(' ')[0]}` : '';
    let roleName = '';
    switch(user.role) {
      case 'student': 
        roleName = 'Estudiante';
        break;
      case 'teacher': 
        roleName = 'Docente';
        break;
      case 'admin': 
        roleName = 'Administrador';
        break;
      case 'coordinator': 
        roleName = 'Coordinador';
        break;
      default: 
        roleName = '';
        break;
    }
    return `Bienvenido ${roleName}${name}`;
  }

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <SidebarTrigger className="md:hidden" />
      <h1 className="hidden font-headline text-xl font-semibold md:block">
        {getTitle()}
      </h1>
      <div className="ml-auto flex items-center gap-4">
        <Button variant="ghost" size="icon" className="rounded-full">
          <Bell className="h-5 w-5" />
          <span className="sr-only">Ver notificaciones</span>
        </Button>
        <UserNav user={user} />
      </div>
    </header>
  );
}
