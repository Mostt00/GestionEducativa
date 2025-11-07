'use client';

import { useState, useEffect, useMemo } from 'react';
import type { ColumnDef, Table as TanstackTable } from '@tanstack/react-table';
import { listenToCollection, deleteDocument, createDocument, updateDocument } from '@/lib/institutional-actions';
import type { AcademicPeriod, Institution } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, MoreHorizontal, ArrowUpDown } from 'lucide-react';

import { DataTable } from './data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AcademicPeriodForm } from './academic-period-form';
import { DeleteDialog } from './delete-dialog';
import { Input } from '@/components/ui/input';

interface Props {
    institutionId: string;
    institutionType: Institution['tipo'];
}

function PeriodsTableToolbar({ table }: { table: TanstackTable<AcademicPeriod> }) {
  return (
    <Input
      placeholder="Filtrar por nombre..."
      value={(table.getColumn('nombre')?.getFilterValue() as string) ?? ""}
      onChange={(event) => table.getColumn('nombre')?.setFilterValue(event.target.value)}
      className="w-full md:max-w-sm"
    />
  )
}

export function AcademicPeriodsManager({ institutionId, institutionType }: Props) {
  const [items, setItems] = useState<AcademicPeriod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<AcademicPeriod | null>(null);
  const [itemToDelete, setItemToDelete] = useState<AcademicPeriod | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  const collectionPath = `institutions/${institutionId}/periodos_academicos`;

  useEffect(() => {
    if (!firestore) return;
    const unsubscribe = listenToCollection<AcademicPeriod>(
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

  const handleEdit = (item: AcademicPeriod) => {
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

  const handleFormSuccess = async (data: Omit<AcademicPeriod, 'id' | 'institutionId' | 'tipo'>) => {
    if (!firestore) return;
    try {
      const dataWithContext = { ...data, institutionId, tipo: institutionType };
      if (selectedItem) {
        await updateDocument(firestore, collectionPath, selectedItem.id, dataWithContext);
        toast({ title: 'Éxito', description: 'Periodo académico actualizado.' });
      } else {
        await createDocument(firestore, collectionPath, dataWithContext);
        toast({ title: 'Éxito', description: 'Periodo académico creado.' });
      }
      handleFormClose();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };
  
  const handleDeleteRequest = (item: AcademicPeriod) => {
    setItemToDelete(item);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete || !firestore) return;
    try {
      await deleteDocument(firestore, collectionPath, itemToDelete.id);
      toast({ title: 'Éxito', description: `El periodo "${itemToDelete.nombre}" ha sido eliminado.` });
    } catch (error: any) {
       toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setItemToDelete(null);
    }
  };

  const columns: ColumnDef<AcademicPeriod>[] = useMemo(() => [
    {
      accessorKey: 'nombre',
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Nombre <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    { 
      accessorKey: 'tipo', 
      header: 'Tipo',
      cell: ({ row }) => <span className="capitalize">{row.original.tipo}</span>,
    },
    { accessorKey: 'divisiones', header: `Número de ${institutionType === 'colegio' ? 'Periodos' : 'Cortes'}` },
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
  ], [institutionType]);

  if (isFormOpen) {
    return <AcademicPeriodForm 
        period={selectedItem} 
        onSuccess={handleFormSuccess} 
        onClose={handleFormClose}
        institutionType={institutionType}
    />;
  }

  return (
    <>
        <Card>
            <CardHeader>
            <div className='flex flex-col md:flex-row justify-between items-start md:items-center gap-4'>
                <div>
                    <CardTitle>Periodos Académicos</CardTitle>
                    <CardDescription>Crea, edita y elimina los periodos académicos de la institución.</CardDescription>
                </div>
                <Button onClick={handleAddNew} className="w-full md:w-auto">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Nuevo Periodo
                </Button>
            </div>
            </CardHeader>
            <CardContent>
              <DataTable columns={columns} data={items} isLoading={isLoading}>
                {(table) => <PeriodsTableToolbar table={table} />}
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
