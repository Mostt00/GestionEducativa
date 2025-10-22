'use client';

import { useState } from 'react';
import type { User } from '@/lib/types';
import { users as mockUsers } from '@/lib/data'; // Import mock data
import { PlusCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserTable } from '@/components/admin/users/user-table';
import { UserForm } from '@/components/admin/users/user-form';
import { useToast } from '@/hooks/use-toast';
import { DeleteUserDialog } from '@/components/admin/users/delete-user-dialog';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [isLoading, setIsLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  
  const { toast } = useToast();

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleAddNewUser = () => {
    setSelectedUser(null);
    setIsFormOpen(true);
  };

  const handleFormSuccess = (updatedOrNewUser: User) => {
    if (selectedUser) {
      // Update existing user
      setUsers(prevUsers => prevUsers.map(u => u.id === updatedOrNewUser.id ? updatedOrNewUser : u));
    } else {
      // Add new user
      setUsers(prevUsers => [updatedOrNewUser, ...prevUsers]);
    }
     setIsFormOpen(false);
     setSelectedUser(null);
  }

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedUser(null);
  };
  
  const handleDeleteRequest = (user: User) => {
    setUserToDelete(user);
  };
  
  const handleDeleteConfirm = () => {
      if (!userToDelete) return;
      setUsers(prevUsers => prevUsers.filter(u => u.id !== userToDelete.id));
      toast({
          title: "Usuario Eliminado (Simulado)",
          description: `${userToDelete.name} ha sido eliminado de la lista.`,
      });
      setUserToDelete(null);
  };

  if (isFormOpen) {
    return (
      <UserForm
        user={selectedUser}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
      />
    );
  }

  return (
    <>
      {userToDelete && (
        <DeleteUserDialog
          user={userToDelete}
          isOpen={!!userToDelete}
          onClose={() => setUserToDelete(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
              Gestión de Usuarios
            </h1>
            <p className="text-muted-foreground">
              Crea, edita y gestiona los usuarios del sistema.
            </p>
          </div>
          <div className="flex gap-2">
              <Button onClick={handleAddNewUser}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Nuevo Usuario
              </Button>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Lista de Usuarios</CardTitle>
            <CardDescription>
              Un total de {users.length} usuarios registrados en el sistema.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UserTable 
              data={users}
              isLoading={isLoading}
              onEdit={handleEditUser}
              onDelete={handleDeleteRequest}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
