'use client';

import { type ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import type { Course, User } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const institutionTranslations: Record<Course['tipoInstitucion'], string> = {
  colegio: 'Colegio',
  universidad: 'Universidad',
};

interface ColumnsProps {
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
  teachers: User[];
}

export const createCourseColumns = ({ onEdit, onDelete, teachers }: ColumnsProps): ColumnDef<Course>[] => {
  const teacherMap = new Map(teachers.map(t => [t.id, t.name]));

  return [
    {
      accessorKey: 'nombre',
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          Nombre del Curso
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const course = row.original;
        return (
          <div className="flex flex-col">
            <span className="font-medium">{course.nombre}</span>
            <span className="text-sm text-muted-foreground">{course.codigo}</span>
          </div>
        );
      },
      filterFn: (row, id, value) => {
        const course = row.original;
        const searchTerm = String(value).toLowerCase();
        return course.nombre.toLowerCase().includes(searchTerm) || course.codigo.toLowerCase().includes(searchTerm);
      }
    },
    {
      accessorKey: 'tipoInstitucion',
      header: 'Tipo',
      cell: ({ row }) => {
        const tipo = row.getValue('tipoInstitucion') as Course['tipoInstitucion'];
        return <Badge variant="secondary">{institutionTranslations[tipo]}</Badge>;
      },
    },
    {
      accessorKey: 'profesorAsignado',
      header: 'Profesor Asignado',
      cell: ({ row }) => {
        const teacherId = row.getValue('profesorAsignado') as string;
        const teacherName = teacherMap.get(teacherId);
        return <span className="text-muted-foreground">{teacherName || 'Sin Asignar'}</span>;
      },
    },
    {
        accessorKey: 'fechaCreacion',
        header: 'Fecha de Creación',
        cell: ({ row }) => {
            const fecha = row.original.fechaCreacion;
            if (!fecha || !fecha.toDate) return 'N/A';
            return <span>{format(fecha.toDate(), "dd/MM/yyyy", { locale: es })}</span>
        },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const course = row.original;
        return (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Abrir menú</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onEdit(course)}>
                  Editar Curso
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/40"
                  onClick={() => onDelete(course)}
                >
                  Eliminar Curso
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
};
