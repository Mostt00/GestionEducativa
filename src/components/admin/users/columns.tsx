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
import { useState } from 'react';
import { DeleteUserDialog } from './delete-user-dialog';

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

interface ColumnsProps {
    onEdit: (user: User) => void;
}

export const columns = ({ onEdit }: ColumnsProps): ColumnDef<User>[] => {
    
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const handleDeleteClick = (user: User) => {
        setSelectedUser(user);
        setIsDeleteDialogOpen(true);
    };

    return [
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
            return (
                <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={user.photoURL} alt={user.name} />
                        <AvatarFallback>{user.name?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                         <span className="font-medium">{user.name}</span>
                         <span className="text-sm text-muted-foreground">{user.email}</span>
                    </div>
                </div>
            );
        },
        },
        {
        accessorKey: 'role',
        header: 'Rol',
        cell: ({ row }) => (
            <Badge variant={getRoleBadgeVariant(row.getValue('role'))} className="capitalize">
            {row.getValue('role')}
            </Badge>
        ),
        filterFn: (row, id, value) => {
            return value.includes(row.getValue(id));
        },
        },
        {
            accessorKey: 'grade',
            header: 'Grado/Área',
            cell: ({ row }) => {
                const user = row.original;
                return <span className="text-muted-foreground">{user.grade || user.department || 'N/A'}</span>
            }
        },
        {
        id: 'actions',
        cell: ({ row }) => {
            const user = row.original;

            return (
            <>
                { selectedUser && <DeleteUserDialog
                    user={selectedUser}
                    isOpen={isDeleteDialogOpen}
                    onClose={() => setIsDeleteDialogOpen(false)}
                /> }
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
                        onClick={() => handleDeleteClick(user)}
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
