'use client';

import { useState, useEffect, useMemo } from 'react';
import type { ColumnDef, Table as TanstackTable } from '@tanstack/react-table';
import { listenToCollection, deleteDocument, createDocument, updateDocument } from '@/lib/institutional-actions';
import type { Program, Sede, Institution } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, MoreHorizontal, ArrowUpDown, ChevronsUpDown } from 'lucide-react';

import { DataTable } from './data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuCheckboxItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { ProgramForm } from './program-form';
import { DeleteDialog } from './delete-dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface Props {
    institutionId: string;
    institutionType: Institution['tipo'];
}

function ProgramsTableToolbar({ table, sedes }: { table: TanstackTable<Program>, sedes: Sede[] }) {
    const selectedSedeId = table.getColumn('sedeId')?.getFilterValue() as string | undefined;
    const selectedSedeName = selectedSedeId ? sedes.find(s => s.id === selectedSedeId)?.nombre : 'Todas las sedes';

    return (
        <div className="flex flex-col md:flex-row items-center gap-4">
            <Input
              placeholder="Filtrar por nombre..."
              value={(table.getColumn("nombre")?.getFilterValue() as string) ?? ""}
              onChange={(event) =>
                  table.getColumn("nombre")?.setFilterValue(event.target.value)
              }
              className="w-full md:max-w-sm"
            />
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full md:w-auto ml-auto">
                       Sede: {selectedSedeName}
                       <ChevronsUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => table.getColumn('sedeId')?.setFilterValue(undefined)}>
                        Todas las sedes
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {sedes.map(sede => (
                        <DropdownMenuItem 
                            key={sede.id}
                            onClick={() => table.getColumn('sedeId')?.setFilterValue(sede.id)}
                        >
                            {sede.nombre}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}

export function ProgramsManager({ institutionId, institutionType }: Props) {
  const [items, setItems] = useState<Program[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Program | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Program | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  const programCollectionPath = `institutions/${institutionId}/programas`;
  const campusCollectionPath = `institutions/${institutionId}/sedes`;

  useEffect(() => {
    if (!firestore) return;
    const unsubPrograms = listenToCollection<Program>(
      firestore,
      programCollectionPath,
      (data) => {
        setItems(data);
        setIsLoading(false);
      },
      (error) => {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
        setIsLoading(false);
      }
    );
    const unsubSedes = listenToCollection<Sede>(
        firestore,
        campusCollectionPath,
        (data) => setSedes(data),
        (error) => toast({ variant: 'destructive', title: 'Error cargando sedes', description: error.message })
    );

    return () => {
        unsubPrograms();
        unsubSedes();
    };
  }, [firestore, toast, programCollectionPath, campusCollectionPath]);

  const handleEdit = (item: Program) => {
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

  const handleFormSuccess = async (data: Omit<Program, 'id' | 'institutionId' | 'tipo'>) => {
    if (!firestore) return;
    try {
      const dataWithContext = { ...data, institutionId, tipo: institutionType };
      if (selectedItem) {
        await updateDocument(firestore, programCollectionPath, selectedItem.id, dataWithContext);
        toast({ title: 'Éxito', description: 'Programa actualizado.' });
      } else {
        await createDocument(firestore, programCollectionPath, dataWithContext);
        toast({ title: 'Éxito', description: 'Programa creado.' });
      }
      handleFormClose();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };
  
  const handleDeleteRequest = (item: Program) => {
    setItemToDelete(item);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete || !firestore) return;
    try {
      await deleteDocument(firestore, programCollectionPath, itemToDelete.id);
      toast({ title: 'Éxito', description: `El programa "${itemToDelete.nombre}" ha sido eliminado.` });
    } catch (error: any) {
       toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setItemToDelete(null);
    }
  };
  
  const sedeMap = useMemo(() => new Map(sedes.map(s => [s.id, s.nombre])), [sedes]);

  const columns: ColumnDef<Program>[] = useMemo(() => [
    {
      accessorKey: 'nombre',
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Nombre del Programa <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    { 
      accessorKey: 'sedeId', 
      header: 'Sede',
      cell: ({ row }) => sedeMap.get(row.original.sedeId) || 'N/A',
      filterFn: (row, id, value) => {
        return value ? value === row.getValue(id) : true;
      }
    },
    { 
      accessorKey: 'tipo', 
      header: 'Tipo',
      cell: ({ row }) => <Badge variant="secondary" className="capitalize">{row.original.tipo}</Badge>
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
  ], [sedeMap]);

  if (isFormOpen) {
    return <ProgramForm 
        program={selectedItem} 
        sedes={sedes} 
        onSuccess={handleFormSuccess} 
        onClose={handleFormClose} 
    />;
  }

  return (
    <>
        <Card>
            <CardHeader>
                <div className='flex flex-col md:flex-row justify-between items-start md:items-center gap-4'>
                    <div>
                        <CardTitle>Programas Académicos</CardTitle>
                        <CardDescription>Gestiona los programas académicos ofrecidos por la institución.</CardDescription>
                    </div>
                    <Button onClick={handleAddNew} className="w-full md:w-auto">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Nuevo Programa
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <DataTable columns={columns} data={items} isLoading={isLoading}>
                    {(table) => <ProgramsTableToolbar table={table} sedes={sedes} />}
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
