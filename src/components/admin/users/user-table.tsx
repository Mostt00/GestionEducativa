
'use client';

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
  getFacetedRowModel,
  getFacetedUniqueValues,
  RowSelectionState,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useState, useMemo, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { Skeleton } from '@/components/ui/skeleton';
import type { User, Institution, Sede, Program } from '@/lib/types';
import { createColumns } from './columns';
import { ChevronsUpDown } from 'lucide-react';

interface DataTableProps<TData, TValue> {
  data: TData[];
  isLoading: boolean;
  institutions: Institution[];
  sedes: Sede[];
  programs: Program[];
  onSelectedRowsChange: (rows: TData[]) => void;
  rowSelection: RowSelectionState;
  setRowSelection: (selection: RowSelectionState) => void;
}

const roleTranslations: Record<User['role'], string> = {
    admin: 'Administrador',
    teacher: 'Profesor',
    coordinator: 'Coordinador',
    student: 'Estudiante',
};

const allRoles: User['role'][] = ['admin', 'coordinator', 'teacher', 'student'];

export function UserTable<TData extends User, TValue>({
  data,
  isLoading,
  onEdit,
  onDelete,
  institutions,
  sedes,
  programs,
  onSelectedRowsChange,
  rowSelection,
  setRowSelection
}: Omit<DataTableProps<TData, TValue>, 'columns'> & { 
  onEdit: (user: TData) => void, 
  onDelete: (user: TData) => void 
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  const institutionMap = useMemo(() => new Map(institutions.map(i => [i.id, i.nombre])), [institutions]);
  const sedeMap = useMemo(() => new Map(sedes.map(s => [s.id, s.nombre])), [sedes]);
  const programMap = useMemo(() => new Map(programs.map(p => [p.id, p.nombre])), [programs]);

  const columns = useMemo(() => createColumns({ 
    onEdit, 
    onDelete, 
    institutionMap, 
    sedeMap, 
    programMap 
  }), [onEdit, onDelete, institutionMap, sedeMap, programMap]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
  });

  useEffect(() => {
    const selectedRowsData = table.getFilteredSelectedRowModel().rows.map(row => row.original);
    onSelectedRowsChange(selectedRowsData);
  }, [rowSelection, table, onSelectedRowsChange]);

  const selectedRoles = table.getColumn("role")?.getFilterValue() as string[] | undefined ?? [];
  const showStudentFilters = selectedRoles.includes('student');

  const selectedInstitutionId = table.getColumn('institutionId')?.getFilterValue() as string | undefined;
  const selectedInstitutionName = selectedInstitutionId ? institutions.find(i => i.id === selectedInstitutionId)?.nombre : 'Todas';

  const selectedSedeId = table.getColumn('sedeId')?.getFilterValue() as string | undefined;
  const selectedSedeName = selectedSedeId ? sedes.find(s => s.id === selectedSedeId)?.nombre : 'Todas';

  const filteredSedes = useMemo(() => {
    if (!selectedInstitutionId) return [];
    return sedes.filter(s => s.institutionId === selectedInstitutionId);
  }, [selectedInstitutionId, sedes]);


  if (isLoading) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            {Array.from({ length: 4 }).map((_, i) => (
                                <TableHead key={i}><Skeleton className="h-6 w-full" /></TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                {Array.from({ length: 4 }).map((_, j) => (
                                    <TableCell key={j}><Skeleton className="h-8 w-full" /></TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            <Skeleton className="h-10 w-1/3" />
        </div>
    );
  }

  return (
    <div className="w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between py-4 gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
                <Input
                placeholder="Filtrar por nombre..."
                value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
                onChange={(event) =>
                    table.getColumn("name")?.setFilterValue(event.target.value)
                }
                className="w-full sm:max-w-sm"
                />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full sm:w-auto">
                        Rol: {
                            selectedRoles.length > 0
                            ? selectedRoles.map(r => roleTranslations[r as User['role']]).join(', ')
                            : 'Todos'
                        }
                        <ChevronsUpDown className="ml-2 h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {allRoles.map((role) => {
                            const currentFilter = (table.getColumn("role")?.getFilterValue() as string[] | undefined) ?? [];
                            return (
                            <DropdownMenuCheckboxItem
                                key={role}
                                className="capitalize"
                                checked={currentFilter.includes(role)}
                                onCheckedChange={(value) => {
                                    const newFilter = value 
                                        ? [...currentFilter, role]
                                        : currentFilter.filter(r => r !== role);
                                    table.getColumn("role")?.setFilterValue(newFilter.length ? newFilter : undefined);
                                }}
                            >
                                {roleTranslations[role as User['role']] || role}
                            </DropdownMenuCheckboxItem>
                            )
                        })}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {showStudentFilters && (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-full sm:w-auto">
                            Institución: {selectedInstitutionName}
                            <ChevronsUpDown className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { table.getColumn('institutionId')?.setFilterValue(undefined); table.getColumn('sedeId')?.setFilterValue(undefined); }}>
                                Todas las instituciones
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {institutions.map(inst => (
                                <DropdownMenuItem 
                                    key={inst.id}
                                    onClick={() => { table.getColumn('institutionId')?.setFilterValue(inst.id); table.getColumn('sedeId')?.setFilterValue(undefined); }}
                                >
                                    {inst.nombre}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {selectedInstitutionId && filteredSedes.length > 0 && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-full sm:w-auto">
                                Sede: {selectedSedeName}
                                <ChevronsUpDown className="ml-2 h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => table.getColumn('sedeId')?.setFilterValue(undefined)}>
                                    Todas las sedes
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {filteredSedes.map(sede => (
                                    <DropdownMenuItem 
                                        key={sede.id}
                                        onClick={() => table.getColumn('sedeId')?.setFilterValue(sede.id)}
                                    >
                                        {sede.nombre}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            )}
      </div>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No se encontraron resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} de{" "}
            {table.getFilteredRowModel().rows.length} fila(s) seleccionada(s).
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Siguiente
        </Button>
      </div>
    </div>
  );
}
