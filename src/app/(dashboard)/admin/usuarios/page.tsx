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
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const firestore = useFirestore();
  const { user: authUser, loading: authLoading } = useAuth();
  const router = useRouter();

  // Role check
  useEffect(() => {
    if (!authLoading && authUser) {
      // In a real app, you'd fetch user role from Firestore here
      const currentUserData = users.find(u => u.uid === authUser.uid);
      if (currentUserData && currentUserData.role !== 'admin') {
        // router.push('/no-autorizado'); // Redirect if not admin
        console.warn("Access denied: User is not an admin.");
      }
    }
  }, [authUser, authLoading, router, users]);


  useEffect(() => {
    if (!firestore) return;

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
        <Button onClick={handleAddNewUser}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nuevo Usuario
        </Button>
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
            columns={columns({ onEdit: handleEditUser })} 
            data={users}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
