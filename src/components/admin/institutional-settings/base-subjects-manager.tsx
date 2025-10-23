'use client';

import { useState, useEffect, useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { listenToCollection, deleteDocument, createDocument, updateDocument } from '@/lib/institutional-actions';
import type { BaseSubject } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, MoreHorizontal, ArrowUpDown } from 'lucide-react';

import { DataTable } from './data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { BaseSubjectForm } from './base-subject-form';
import { DeleteDialog } from './delete-dialog';
import { Badge } from '@/components/ui/badge';

const SUBJECT_COLLECTION = 'materias_base';

export function BaseSubjectsManager() {
  const [items, setItems] = useState<BaseSubject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<BaseSubject | null>(null);
  const [itemToDelete, setItemToDelete] = useState<BaseSubject | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore) return;
    const unsubscribe = listenToCollection<BaseSubject>(
      firestore,
      SUBJECT_COLLECTION,
      (data) => {
        setItems(data);
        setIsLoading(false);
      },
      (error) => {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [firestore, toast]);

  const handleEdit = (item: BaseSubject) => {
    setSelectedItem(item);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setSelectedItem(null);
    setIsFormOpen(true);
  };
  
  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedItem(null);
  }

  const handleFormSuccess = async (data: Omit<BaseSubject, 'id' | 'codigo'>) => {
    if (!firestore) return;
    try {
      if (selectedItem) {
        await updateDocument(firestore, SUBJECT_COLLECTION, selectedItem.id, data);
        toast({ title: 'Éxito', description: 'Materia actualizada.' });
      } else {
        const codePrefix = data.nombre.substring(0, 2).toUpperCase();
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const codigo = `${codePrefix}${randomNum}`;
        await createDocument(firestore, SUBJECT_COLLECTION, { ...data, codigo });
        toast({ title: 'Éxito', description: 'Materia creada.' });
      }
      handleFormClose();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };
  
  const handleDeleteRequest = (item: BaseSubject) => {
    setItemToDelete(item);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete || !firestore) return;
    try {
      await deleteDocument(firestore, SUBJECT_COLLECTION, itemToDelete.id);
      toast({ title: 'Éxito', description: `La materia "${itemToDelete.nombre}" ha sido eliminada.` });
    } catch (error: any) {
       toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setItemToDelete(null);
    }
  };

  const columns: ColumnDef<BaseSubject>[] = useMemo(() => [
    { accessorKey: 'codigo', header: 'Código' },
    {
      accessorKey: 'nombre',
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Nombre de la Materia <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    { accessorKey: 'area', header: 'Área' },
    { 
      accessorKey: 'tipo', 
      header: 'Tipo',
      cell: ({ row }) => <Badge variant="outline" className="capitalize">{row.original.tipo}</Badge>
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => handleEdit(item)}>Editar</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDeleteRequest(item)} className="text-red-500">Eliminar</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ], []);

  if (isFormOpen) {
    return <BaseSubjectForm subject={selectedItem} onSuccess={handleFormSuccess} onClose={handleFormClose} />;
  }

  return (
    <>
        <Card>
            <CardHeader>
                <div className='flex justify-between items-start'>
                    <div>
                        <CardTitle>Materias Base</CardTitle>
                        <CardDescription>Registra las asignaturas o materias base del sistema.</CardDescription>
                    </div>
                    <Button onClick={handleAddNew}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Nueva Materia
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
            <DataTable columns={columns} data={items} isLoading={isLoading} filterColumn='nombre' />
            </CardContent>
        </Card>
        {itemToDelete && (
            <DeleteDialog
            item={itemToDelete}
            isOpen={!!itemToDelete}
            onClose={() => setItemToDelete(null)}
            onConfirm={handleDeleteConfirm}
            itemName={itemToDelete.nombre}
            />
        )}
    </>
  );
}
