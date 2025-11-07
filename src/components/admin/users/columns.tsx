
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, ArrowUpDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { User } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Checkbox } from '@/components/ui/checkbox';


const getRoleBadgeVariant = (role: User['role']) => {
  switch (role) {
    case 'admin':
      return 'destructive';
    case 'teacher':
      return 'secondary';
    case 'coordinator':
        return 'outline';
    case 'student':
    default:
      return 'default';
  }
};

const roleTranslations: Record<User['role'], string> = {
    admin: 'Administrador',
    teacher: 'Profesor',
    coordinator: 'Coordinador',
    student: 'Estudiante',
  };

export interface ColumnsProps {
    onEdit: (user: User) => void;
    onDelete: (user: User) => void;
    institutionMap: Map<string, string>;
    sedeMap: Map<string, string>;
    programMap: Map<string, string>;
}

export const createColumns = ({ onEdit, onDelete, institutionMap, sedeMap, programMap }: ColumnsProps): ColumnDef<User>[] => {
    
    return [
        {
            id: "select",
            header: ({ table }) => (
              <Checkbox
                checked={
                  table.getIsAllPageRowsSelected() ||
                  (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
              />
            ),
            cell: ({ row }) => (
              <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
              />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
        accessorKey: 'name',
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Nombre
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
        cell: ({ row }) => {
            const user = row.original;
            const avatar = PlaceHolderImages.find((img) => img.id === user.avatarId);
            return (
                <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={user.photoURL || avatar?.imageUrl} alt={user.name} />
                        <AvatarFallback>{user.name?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-grow">
                         <span className="font-medium">{user.name}</span>
                         <span className="block text-sm text-muted-foreground">{user.email}</span>
                    </div>
                    {user.status === 'inactive' && (
                        <Badge variant="destructive" className="ml-2">Inactivo</Badge>
                    )}
                </div>
            );
        },
        },
        {
        accessorKey: 'role',
        header: 'Rol',
        cell: ({ row }) => {
            const role = row.getValue('role') as User['role'];
            return (
                <Badge variant={getRoleBadgeVariant(role)} className="capitalize">
                {roleTranslations[role] || role}
                </Badge>
            )
        },
        filterFn: (row, id, value) => {
            const roles = value as string[];
            return roles.length === 0 || roles.includes(row.getValue(id));
        },
        },
        {
            accessorKey: 'institutionId',
            header: 'Institución',
            cell: ({ row }) => {
                if (row.original.role === 'admin') return null;
                return institutionMap.get(row.original.institutionId || '') || null;
            },
            filterFn: (row, id, value) => {
                return !value || value === row.getValue(id);
            },
        },
        {
            accessorKey: 'sedeId',
            header: 'Sede',
            cell: ({ row }) => {
                if (row.original.role === 'admin') return null;
                return sedeMap.get(row.original.sedeId || '') || null;
            },
            filterFn: (row, id, value) => {
                return !value || value === row.getValue(id);
            },
        },
        {
            id: 'infoAdicional',
            header: 'Info Adicional',
            cell: ({ row }) => {
                const user = row.original;
                if (user.role === 'student') {
                    return (
                        <div className="text-xs text-muted-foreground">
                            <div>Programa: {programMap.get(user.programaId || '') || 'N/A'}</div>
                            <div>
                                {user.semestre ? `Sem: ${user.semestre}` : user.grade ? `Grado: ${user.grade}`: ''}
                            </div>
                        </div>
                    );
                }
                if (user.role === 'teacher' || user.role === 'coordinator') {
                    return <span className="text-muted-foreground">{user.department || null}</span>
                }
                return null;
            }
        },
        {
        id: 'actions',
        cell: ({ row }) => {
            const user = row.original;

            return (
            <>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Abrir menú</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => onEdit(user)}>
                        Editar Usuario
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/40"
                        onClick={() => onDelete(user)}
                    >
                        Eliminar Usuario
                    </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </>
            );
        },
        },
    ];
};

    