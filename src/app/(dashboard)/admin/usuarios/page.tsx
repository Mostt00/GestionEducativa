
'use client';

import { useState, useEffect, useMemo } from 'react';
import type { User, Institution, Sede, Program } from '@/lib/types';
import { PlusCircle } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { collection, onSnapshot, query, getDocs } from 'firebase/firestore';
import { updateUsersStatus } from '@/lib/user-actions';
import type { RowSelectionState } from '@tanstack/react-table';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserTable } from '@/components/admin/users/user-table';
import { UserForm } from '@/components/admin/users/user-form';
import { useToast } from '@/hooks/use-toast';
import { DeleteUserDialog } from '@/components/admin/users/delete-user-dialog';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// Custom sorting function based on role hierarchy
const roleHierarchy: Record<User['role'], number> = {
  admin: 1,
  coordinator: 2,
  teacher: 3,
  student: 4,
};

const sortUsersByRole = (a: User, b: User) => {
  const roleA = roleHierarchy[a.role] || 5;
  const roleB = roleHierarchy[b.role] || 5;
  if (roleA !== roleB) {
    return roleA - roleB;
  }
  // As a secondary sort, use name
  return a.name.localeCompare(b.name);
};


export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [selectedRows, setSelectedRows] = useState<User[]>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  
  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore) return;

    setIsLoading(true);
    
    // The query no longer sorts by name, as we will sort on the client
    const usersQuery = query(collection(firestore, 'users'));

    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      // Sort users by role hierarchy
      usersData.sort(sortUsersByRole);
      setUsers(usersData);
    }, (error) => {
      console.error("Error fetching users from Firestore:", error);
      const permissionError = new FirestorePermissionError({
        path: 'users',
        operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);

      toast({
        variant: 'destructive',
        title: 'Error de Carga',
        description: 'No se pudieron cargar los usuarios desde Firestore.',
      });
      setIsLoading(false);
    });

    const fetchRelatedData = async () => {
        try {
            const instQuery = query(collection(firestore, 'institutions'));
            const instSnapshot = await getDocs(instQuery);
            const institutionsData = instSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Institution));
            setInstitutions(institutionsData);

            const allSedes: Sede[] = [];
            const allPrograms: Program[] = [];

            for (const inst of institutionsData) {
                const sedesQuery = query(collection(firestore, `institutions/${inst.id}/sedes`));
                const sedesSnapshot = await getDocs(sedesQuery);
                sedesSnapshot.forEach(doc => {
                    allSedes.push({ id: doc.id, institutionId: inst.id, ...doc.data() } as Sede);
                });

                const programsQuery = query(collection(firestore, `institutions/${inst.id}/programas`));
                const programsSnapshot = await getDocs(programsQuery);
                programsSnapshot.forEach(doc => {
                    allPrograms.push({ id: doc.id, institutionId: inst.id, ...doc.data() } as Program);
                });
            }
            setSedes(allSedes);
            setPrograms(allPrograms);

        } catch (error) {
            console.error("Error fetching related data:", error);
            toast({
                variant: 'destructive',
                title: 'Error de Carga',
                description: 'No se pudieron cargar las instituciones, sedes y programas.',
            });
        } finally {
            setIsLoading(false);
        }
    }

    fetchRelatedData();

    return () => {
        unsubscribeUsers();
    };
  }, [firestore, toast]);


  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleAddNewUser = () => {
    setSelectedUser(null);
    setIsFormOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedUser(null);
    toast({
        title: selectedUser ? 'Usuario Actualizado' : 'Usuario Creado',
        description: `Los datos se han ${selectedUser ? 'actualizado' : 'guardado'} correctamente.`,
    });
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedUser(null);
  };
  
  const handleDeleteRequest = (user: User) => {
    setUserToDelete(user);
  };
  
  const handleDeleteConfirm = () => {
      // The dialog now handles the logic, we just need to close it
      // and let the onSnapshot update the UI.
      setUserToDelete(null);
  };

  const handleUpdateStatus = async (status: 'active' | 'inactive') => {
    const uidsToUpdate = selectedRows.map(row => row.uid);
    if (uidsToUpdate.length === 0) return;

    try {
        await updateUsersStatus(uidsToUpdate, status);
        toast({
            title: status === 'active' ? 'Usuarios Activados' : 'Usuarios Inactivados',
            description: `${uidsToUpdate.length} usuario(s) han sido marcados como ${status === 'active' ? 'activos' : 'inactivos'}.`
        });
        setRowSelection({}); // Deselect rows on success
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: `Error al ${status === 'active' ? 'activar' : 'inactivar'}`,
            description: 'No se pudo actualizar el estado de los usuarios.'
        });
    }
  }
  
  const selectionState = useMemo(() => {
    if (selectedRows.length === 0) {
      return 'none';
    }
    const allInactive = selectedRows.every(row => row.status === 'inactive');
    if (allInactive) {
      return 'all_inactive';
    }
    const allActive = selectedRows.every(row => row.status !== 'inactive');
    if (allActive) {
      return 'all_active';
    }
    return 'mixed';
  }, [selectedRows]);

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
              {selectionState === 'all_active' && (
                <Button variant="destructive" onClick={() => handleUpdateStatus('inactive')}>
                    Inactivar ({selectedRows.length})
                </Button>
              )}
              {selectionState === 'all_inactive' && (
                 <Button onClick={() => handleUpdateStatus('active')} className="bg-green-600 hover:bg-green-700 text-white">
                    Activar ({selectedRows.length})
                </Button>
              )}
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
              institutions={institutions}
              sedes={sedes}
              programs={programs}
              onSelectedRowsChange={setSelectedRows}
              rowSelection={rowSelection}
              setRowSelection={setRowSelection}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
