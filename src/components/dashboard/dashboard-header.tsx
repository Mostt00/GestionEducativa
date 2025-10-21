'use client';

import type { Dispatch, SetStateAction } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  Shield,
  Settings,
  User as UserIcon,
} from 'lucide-react';
import type { Role, User } from '@/lib/types';
import { users } from '@/lib/data';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface DashboardHeaderProps {
  user: User;
  setRole: Dispatch<SetStateAction<Role>>;
}

function RoleSwitcher({ currentRole, setRole }: { currentRole: Role, setRole: Dispatch<SetStateAction<Role>> }) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="role-switcher" className="text-sm font-medium text-muted-foreground">
        Ver como:
      </label>
      <Select value={currentRole} onValueChange={(value) => setRole(value as Role)}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Selecciona un rol" />
        </SelectTrigger>
        <SelectContent>
          {users.map((u) => (
            <SelectItem key={u.id} value={u.role}>
              <span className="font-medium capitalize">{u.role === 'student' ? 'Estudiante' : u.role === 'teacher' ? 'Profesor' : u.role === 'admin' ? 'Admin' : 'Coordinador'}</span>
              <span className="text-muted-foreground"> ({u.name})</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function UserNav({ user }: { user: User }) {
  const avatar = PlaceHolderImages.find((img) => img.id === user.avatarId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarImage src={avatar?.imageUrl} alt={user.name} data-ai-hint="person portrait" />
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
        <DropdownMenuItem>
          <Settings className="mr-2 h-4 w-4" />
          <span>Configuración</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Cerrar sesión</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DashboardHeader({ user, setRole }: DashboardHeaderProps) {
  const getTitle = () => {
    switch(user.role) {
      case 'student': return 'Panel de Estudiante';
      case 'teacher': return 'Panel de Profesor';
      case 'admin': return 'Panel de Administrador';
      case 'coordinator': return 'Panel de Coordinador';
      default: return 'Panel';
    }
  }

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <SidebarTrigger className="md:hidden" />
      <h1 className="hidden font-headline text-xl font-semibold md:block">
        {getTitle()}
      </h1>
      <div className="ml-auto flex items-center gap-4">
        <div className="hidden md:block">
          <RoleSwitcher currentRole={user.role} setRole={setRole} />
        </div>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Bell className="h-5 w-5" />
          <span className="sr-only">Ver notificaciones</span>
        </Button>
        <UserNav user={user} />
      </div>
    </header>
  );
}
