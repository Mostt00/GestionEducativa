'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, Query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { User } from '@/lib/types';
import { PlusCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserTable } from '@/components/admin/users/user-table';
import { columns } from '@/components/admin/users/columns';
import { UserForm } from '@/components/admin/users/user-form';
import { syncUsers } from '@/lib/user-actions';
import { useToast } from '@/hooks/use-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const { toast } = useToast();

  const firestore = useFirestore();

  useEffect(() => {
    if (!firestore) {
      // Firestore is not yet available, keep loading
      return;
    }

    setIsLoading(true);
    const usersQuery = collection(firestore, 'users') as Query<User>;
    
    const unsubscribe = onSnapshot(usersQuery, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as User));
      setUsers(usersData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching users: ", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [firestore]);
  
  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleAddNewUser = () => {
    setSelectedUser(null);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedUser(null);
  };
  
  const handleSyncUsers = async () => {
    setIsSyncing(true);
    try {
        await syncUsers();
        toast({
            title: 'Sincronización Completa',
            description: 'Los usuarios de prueba se han sincronizado con Firebase Authentication.'
        });
    } catch (error) {
        console.error(error);
        toast({
            variant: 'destructive',
            title: 'Error de Sincronización',
            description: 'No se pudieron sincronizar los usuarios.'
        });
    } finally {
        setIsSyncing(false);
    }
  };

  if (isFormOpen) {
    return (
      <UserForm
        user={selectedUser}
        onClose={handleFormClose}
      />
    );
  }

  return (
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
            <Button onClick={handleSyncUsers} variant="outline" disabled={isSyncing}>
                {isSyncing ? 'Sincronizando...' : 'Sincronizar con Auth'}
            </Button>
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
          />
        </CardContent>
      </Card>
    </div>
  );
}
