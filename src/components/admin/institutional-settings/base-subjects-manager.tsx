'use client';

import { useState, useEffect, useMemo } from 'react';
import type { ColumnDef, Table as TanstackTable, FilterFn } from '@tanstack/react-table';
import { rankItem } from '@tanstack/match-sorter-utils';
import { listenToCollection, deleteDocument, createDocument, updateDocument } from '@/lib/institutional-actions';
import type { BaseSubject, Program, Sede, Institution, AcademicPeriod } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, MoreHorizontal, ArrowUpDown, ChevronsUpDown } from 'lucide-react';

import { DataTable } from './data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { BaseSubjectForm } from './base-subject-form';
import { DeleteDialog } from './delete-dialog';
import { Input } from '@/components/ui/input';

interface Props {
    institutionId: string;
    institutionType: Institution['tipo'];
}

const universitySemesters = Array.from({ length: 10 }, (_, i) => String(i + 1));


function SubjectsTableToolbar({ table, programs, sedes, periods, institutionType }: { table: TanstackTable<BaseSubject>, programs: Program[], sedes: Sede[], periods: AcademicPeriod[], institutionType: Institution['tipo'] }) {
    const selectedSedeId = table.getColumn('sedeId')?.getFilterValue() as string | undefined;
    
    const selectedProgramaId = table.getColumn('programaId')?.getFilterValue() as string | undefined;
    const selectedProgramaName = selectedProgramaId ? programs.find(p => p.id === selectedProgramaId)?.nombre : 'Todos';

    const selectedPeriodoId = table.getColumn('periodoId')?.getFilterValue() as string | undefined;
    const selectedPeriodoName = selectedPeriodoId ? periods.find(p => p.id === selectedPeriodoId)?.nombre : 'Todos';

    const selectedSemestre = table.getColumn('semestre')?.getFilterValue() as string | undefined;
    const selectedSemestreName = selectedSemestre || 'Todos';

    const filteredPrograms = useMemo(() => {
        if (!selectedSedeId) return [];
        return programs.filter(p => p.sedeId === selectedSedeId);
    }, [selectedSedeId, programs]);

    const handleSedeChange = (sedeId: string | undefined) => {
        table.getColumn('sedeId')?.setFilterValue(sedeId);
        // Reset dependent filters when sede changes
        table.getColumn('programaId')?.setFilterValue(undefined);
    }
    
    return (
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <Input
              placeholder="Buscar por materia, programa, semestre..."
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="w-full md:max-w-sm"
            />
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                           Sede: {selectedSedeId ? sedes.find(s => s.id === selectedSedeId)?.nombre : 'Todas'}
                           <ChevronsUpDown className="ml-2 h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleSedeChange(undefined)}>
                            Todas las sedes
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {sedes.map(sede => (
                            <DropdownMenuItem 
                                key={sede.id}
                                onClick={() => handleSedeChange(sede.id)}
                            >
                                {sede.nombre}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                {selectedSedeId && (
                  <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-full justify-between">
                               Programa: {selectedProgramaName}
                               <ChevronsUpDown className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => table.getColumn('programaId')?.setFilterValue(undefined)}>
                                Todos los programas
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {filteredPrograms.length > 0 ? filteredPrograms.map(program => (
                                <DropdownMenuItem 
                                    key={program.id}
                                    onClick={() => table.getColumn('programaId')?.setFilterValue(program.id)}
                                >
                                    {program.nombre}
                                </DropdownMenuItem>
                            )) : <DropdownMenuItem disabled>No hay programas para esta sede</DropdownMenuItem>}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-full justify-between">
                               Periodo: {selectedPeriodoName}
                               <ChevronsUpDown className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => table.getColumn('periodoId')?.setFilterValue(undefined)}>
                                Todos los periodos
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {periods.map(periodo => (
                                <DropdownMenuItem 
                                    key={periodo.id}
                                    onClick={() => table.getColumn('periodoId')?.setFilterValue(periodo.id)}
                                >
                                    {periodo.nombre}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {institutionType === 'universidad' && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-full justify-between">
                                   Semestre: {selectedSemestreName}
                                   <ChevronsUpDown className="ml-2 h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => table.getColumn('semestre')?.setFilterValue(undefined)}>
                                    Todos los semestres
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {universitySemesters.map(semestre => (
                                    <DropdownMenuItem 
                                        key={semestre}
                                        onClick={() => table.getColumn('semestre')?.setFilterValue(semestre)}
                                    >
                                        {semestre}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                  </div>
                )}
            </div>
        </div>
    )
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)
    addMeta({ itemRank })
    return itemRank.passed
}

export function BaseSubjectsManager({ institutionId, institutionType }: Props) {
  const [items, setItems] = useState<BaseSubject[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [periods, setPeriods] = useState<AcademicPeriod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<BaseSubject | null>(null);
  const [itemToDelete, setItemToDelete] = useState<BaseSubject | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  const collectionPath = `institutions/${institutionId}/materias_base`;
  const programCollectionPath = `institutions/${institutionId}/programas`;
  const campusCollectionPath = `institutions/${institutionId}/sedes`;
  const periodsCollectionPath = `institutions/${institutionId}/periodos_academicos`;

  useEffect(() => {
    if (!firestore) return;

    const unsubSubjects = listenToCollection<BaseSubject>(firestore, collectionPath, setItems, (error) => toast({ variant: 'destructive', title: 'Error', description: error.message }));
    const unsubPrograms = listenToCollection<Program>(firestore, programCollectionPath, setPrograms, (error) => toast({ variant: 'destructive', title: 'Error cargando programas', description: error.message }));
    const unsubSedes = listenToCollection<Sede>(firestore, campusCollectionPath, setSedes, (error) => toast({ variant: 'destructive', title: 'Error cargando sedes', description: error.message }));
    const unsubPeriods = listenToCollection<AcademicPeriod>(firestore, periodsCollectionPath, setPeriods, (error) => toast({ variant: 'destructive', title: 'Error cargando periodos', description: error.message }));
    
    setIsLoading(false);

    return () => {
        unsubSubjects();
        unsubPrograms();
        unsubSedes();
        unsubPeriods();
    };
  }, [firestore, toast, collectionPath, programCollectionPath, campusCollectionPath, periodsCollectionPath]);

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

  const handleFormSuccess = async (data: Omit<BaseSubject, 'id' | 'codigo' | 'institutionId' | 'tipo' >) => {
    if (!firestore) return;
    try {
      const dataWithContext: Partial<BaseSubject> = { ...data, institutionId, tipo: institutionType };
      if (institutionType !== 'universidad') {
        delete dataWithContext.semestre;
      }
      
      if (selectedItem) {
        await updateDocument(firestore, collectionPath, selectedItem.id, dataWithContext);
        toast({ title: 'Éxito', description: 'Materia actualizada.' });
      } else {
        const codePrefix = data.nombre.substring(0, 2).toUpperCase();
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const codigo = `${codePrefix}${randomNum}`;
        await createDocument(firestore, collectionPath, { ...dataWithContext, codigo });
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
      await deleteDocument(firestore, collectionPath, itemToDelete.id);
      toast({ title: 'Éxito', description: `La materia "${itemToDelete.nombre}" ha sido eliminada.` });
    } catch (error: any) {
       toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setItemToDelete(null);
    }
  };

  const sedeMap = useMemo(() => new Map(sedes.map(s => [s.id, s.nombre])), [sedes]);
  const programMap = useMemo(() => new Map(programs.map(p => [p.id, p.nombre])), [programs]);
  const periodMap = useMemo(() => new Map(periods.map(p => [p.id, p.nombre])), [periods]);

  const globalFilterFn: FilterFn<BaseSubject> = (row, columnId, filterValue) => {
    const subjectName = row.original.nombre;
    const programName = programMap.get(row.original.programaId) || '';
    const semester = row.original.semestre || '';

    const searchableContent = `${subjectName} ${programName} ${semester}`.toLowerCase();
    return searchableContent.includes(String(filterValue).toLowerCase());
  };

  const columns: ColumnDef<BaseSubject>[] = useMemo(() => [
    { accessorKey: 'codigo', header: 'Código' },
    {
      accessorKey: 'nombre',
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Nombre <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    { 
      accessorKey: 'sedeId', 
      header: 'Sede',
      cell: ({ row }) => sedeMap.get(row.original.sedeId) || 'N/A',
      filterFn: (row, id, value) => !value || value === row.getValue(id),
    },
    { 
      accessorKey: 'programaId', 
      header: 'Programa',
      cell: ({ row }) => programMap.get(row.original.programaId) || 'N/A',
      filterFn: (row, id, value) => !value || value === row.getValue(id),
    },
    { 
      accessorKey: 'periodoId', 
      header: 'Periodo',
      cell: ({ row }) => periodMap.get(row.original.periodoId) || 'N/A',
      filterFn: (row, id, value) => !value || value === row.getValue(id),
    },
    ...(institutionType === 'universidad' ? [{
        accessorKey: 'semestre',
        header: 'Semestre',
        filterFn: (row: any, id: any, value: any) => !value || value === row.getValue(id),
      }] as ColumnDef<BaseSubject>[]
      : []),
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
  ], [sedeMap, programMap, periodMap, institutionType]);

  if (isFormOpen) {
    return <BaseSubjectForm 
        subject={selectedItem} 
        onSuccess={handleFormSuccess} 
        onClose={handleFormClose}
        sedes={sedes}
        programs={programs}
        periods={periods}
        institutionType={institutionType}
    />;
  }

  return (
    <>
        <Card>
            <CardHeader>
                <div className='flex flex-col md:flex-row justify-between items-start md:items-center gap-4'>
                    <div>
                        <CardTitle>Materias Base</CardTitle>
                        <CardDescription>Registra las asignaturas o materias base del sistema.</CardDescription>
                    </div>
                    <Button onClick={handleAddNew} className="w-full md:w-auto">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Nueva Materia
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <DataTable columns={columns} data={items} isLoading={isLoading} globalFilterFn={globalFilterFn}>
                    {(table) => <SubjectsTableToolbar table={table} programs={programs} sedes={sedes} periods={periods} institutionType={institutionType} />}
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
