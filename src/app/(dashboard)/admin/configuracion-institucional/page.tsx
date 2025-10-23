'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AcademicPeriodsManager } from '@/components/admin/institutional-settings/academic-periods-manager';
import { CampusesManager } from '@/components/admin/institutional-settings/campuses-manager';
import { ProgramsManager } from '@/components/admin/institutional-settings/programs-manager';
import { BaseSubjectsManager } from '@/components/admin/institutional-settings/base-subjects-manager';
import { School, Building, BookCopy, Library } from 'lucide-react';

export default function InstitutionalSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
          Configuración Institucional
        </h1>
        <p className="text-muted-foreground">
          Gestiona los parámetros fundamentales de la institución.
        </p>
      </div>

      <Tabs defaultValue="periods" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto">
          <TabsTrigger value="periods" className="flex-1 flex items-center gap-2">
            <School className="h-4 w-4" />
            Periodos
          </TabsTrigger>
          <TabsTrigger value="campuses" className="flex-1 flex items-center gap-2">
            <Building className="h-4 w-4" />
            Sedes
          </TabsTrigger>
          <TabsTrigger value="programs" className="flex-1 flex items-center gap-2">
            <BookCopy className="h-4 w-4" />
            Programas
          </TabsTrigger>
          <TabsTrigger value="subjects" className="flex-1 flex items-center gap-2">
            <Library className="h-4 w-4" />
            Materias Base
          </TabsTrigger>
        </TabsList>
        <TabsContent value="periods">
          <AcademicPeriodsManager />
        </TabsContent>
        <TabsContent value="campuses">
          <CampusesManager />
        </TabsContent>
        <TabsContent value="programs">
          <ProgramsManager />
        </TabsContent>
        <TabsContent value="subjects">
          <BaseSubjectsManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}
