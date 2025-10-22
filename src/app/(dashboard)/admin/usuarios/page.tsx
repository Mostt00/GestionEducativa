'use client';

import { useState, useEffect } from 'react';
import type { User } from '@/lib/types';
import { users as mockUsers } from '@/lib/data'; // Import mock data
import { PlusCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserTable } from '@/components/admin/users/user-table';
import { UserForm } from '@/components/admin/users/user-form';
import { useToast } from '@/hooks/use-toast';
import { DeleteUserDialog } from '@/components/admin/users/delete-user-dialog';

const USERS_STORAGE_KEY = 'campus-hub-users';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
      } else {
        setUsers(mockUsers);
      }
    } catch (error) {
      console.error("Failed to load users from localStorage", error);
      setUsers(mockUsers);
    }
    setIsLoading(false);
  }, []);

  const persistUsers = (updatedUsers: User[]) => {
    setUsers(updatedUsers);
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    } catch (error) {
      console.error("Failed to save users to localStorage", error);
      toast({
        variant: 'destructive',
        title: 'Error de guardado',
        description: 'No se pudieron guardar los cambios en el almacenamiento local.',
      });
    }
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleAddNewUser = () => {
    setSelectedUser(null);
    setIsFormOpen(true);
  };

  const handleFormSuccess = (updatedOrNewUser: User) => {
    let updatedUsers;
    if (selectedUser) {
      // Update existing user
      updatedUsers = users.map(u => u.id === updatedOrNewUser.id ? updatedOrNewUser : u);
    } else {
      // Add new user
      updatedUsers = [updatedOrNewUser, ...users];
    }
    persistUsers(updatedUsers);
    setIsFormOpen(false);
    setSelectedUser(null);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedUser(null);
  };
  
  const handleDeleteRequest = (user: User) => {
    setUserToDelete(user);
  };
  
  const handleDeleteConfirm = () => {
      if (!userToDelete) return;
      const updatedUsers = users.filter(u => u.id !== userToDelete.id);
      persistUsers(updatedUsers);
      toast({
          title: "Usuario Eliminado",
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
