'use client';

import { useState, useEffect, useMemo } from 'react';
import type { ColumnDef, Table as TanstackTable } from '@tanstack/react-table';
import { listenToCollection, deleteDocument, createDocument, updateDocument, getCollection } from '@/lib/institutional-actions';
import type { Sede } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, MoreHorizontal, ArrowUpDown } from 'lucide-react';

import { DataTable } from './data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CampusForm } from './campus-form';
import { DeleteDialog } from './delete-dialog';
import { Input } from '@/components/ui/input';

interface Props {
    institutionId: string;
}

function CampusesTableToolbar({ table }: { table: TanstackTable<Sede> }) {
    return (
        <Input
            placeholder="Filtrar por nombre de sede..."
            value={(table.getColumn('nombre')?.getFilterValue() as string) ?? ""}
            onChange={(event) => table.getColumn('nombre')?.setFilterValue(event.target.value)}
            className="w-full md:max-w-sm"
        />
    )
}

export function CampusesManager({ institutionId }: Props) {
  const [items, setItems] = useState<Sede[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Sede | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Sede | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  const collectionPath = `institutions/${institutionId}/sedes`;

  useEffect(() => {
    if (!firestore) return;
    const unsubscribe = listenToCollection<Sede>(
      firestore,
      collectionPath,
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
  }, [firestore, toast, collectionPath]);

  const handleEdit = (item: Sede) => {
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

  const handleFormSuccess = async (data: Omit<Sede, 'id' | 'codigoInterno' | 'institutionId'>) => {
    if (!firestore) return;
    try {
      if (selectedItem) {
        await updateDocument(firestore, collectionPath, selectedItem.id, data);
        toast({ title: 'Éxito', description: 'Sede actualizada.' });
      } else {
        const existingSedes = await getCollection<Sede>(firestore, collectionPath);
        const codePrefix = data.nombre.substring(0, 3).toUpperCase();
        const nextId = existingSedes.length + 1;
        const codigoInterno = `${codePrefix}${nextId}`;
        await createDocument(firestore, collectionPath, { ...data, codigoInterno, institutionId });
        toast({ title: 'Éxito', description: 'Sede creada.' });
      }
      handleFormClose();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };
  
  const handleDeleteRequest = (item: Sede) => {
    setItemToDelete(item);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete || !firestore) return;
    try {
      await deleteDocument(firestore, collectionPath, itemToDelete.id);
      toast({ title: 'Éxito', description: `La sede "${itemToDelete.nombre}" ha sido eliminada.` });
    } catch (error: any) {
       toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setItemToDelete(null);
    }
  };

  const columns: ColumnDef<Sede>[] = useMemo(() => [
    { accessorKey: 'codigoInterno', header: 'Código' },
    {
      accessorKey: 'nombre',
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Nombre <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    { accessorKey: 'direccion', header: 'Dirección' },
    { accessorKey: 'ciudad', header: 'Ciudad' },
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
    return <CampusForm campus={selectedItem} onSuccess={handleFormSuccess} onClose={handleFormClose} />;
  }

  return (
    <>
        <Card>
            <CardHeader>
                <div className='flex flex-col md:flex-row justify-between items-start md:items-center gap-4'>
                    <div>
                        <CardTitle>Sedes o Campus</CardTitle>
                        <CardDescription>Registra y gestiona las diferentes sedes de la institución.</CardDescription>
                    </div>
                    <Button onClick={handleAddNew} className="w-full md:w-auto">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Nueva Sede
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <DataTable columns={columns} data={items} isLoading={isLoading}>
                    {(table) => <CampusesTableToolbar table={table} />}
                </DataTable>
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
