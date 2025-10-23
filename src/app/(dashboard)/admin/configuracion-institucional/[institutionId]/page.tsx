'use client';

import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useParams, notFound, useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AcademicPeriodsManager } from '@/components/admin/institutional-settings/academic-periods-manager';
import { CampusesManager } from '@/components/admin/institutional-settings/campuses-manager';
import { ProgramsManager } from '@/components/admin/institutional-settings/programs-manager';
import { BaseSubjectsManager } from '@/components/admin/institutional-settings/base-subjects-manager';
import { School, Building, BookCopy, Library, ArrowLeft, University } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { Institution } from '@/lib/types';


export default function InstitutionalSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const institutionId = params.institutionId as string;
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    if (!firestore || !institutionId) return;
    
    const fetchInstitution = async () => {
        const docRef = doc(firestore, 'institutions', institutionId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            setInstitution({ id: docSnap.id, ...docSnap.data() } as Institution);
        } else {
            notFound();
        }
        setIsLoading(false);
    }

    fetchInstitution();

  }, [firestore, institutionId]);

  if (isLoading) {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10" />
                <div>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-5 w-64 mt-1" />
                </div>
            </div>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-96 w-full" />
        </div>
    )
  }

  if (!institution) {
    return notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.push('/admin/configuracion-institucional')}>
            <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
            <div className="flex items-center gap-3">
                {institution.logoUrl ? (
                    <img src={institution.logoUrl} alt={institution.nombre} className="h-8 w-8 object-contain rounded-md" />
                ) : (
                    institution.tipo === 'universidad' ? <University className="h-6 w-6 text-muted-foreground" /> : <School className="h-6 w-6 text-muted-foreground" />
                )}
                <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
                    {institution.nombre}
                </h1>
            </div>
            <p className="text-muted-foreground">
            Gestiona los parámetros fundamentales de la institución.
            </p>
        </div>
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
          <AcademicPeriodsManager institutionId={institution.id} institutionType={institution.tipo} />
        </TabsContent>
        <TabsContent value="campuses">
          <CampusesManager institutionId={institution.id} />
        </TabsContent>
        <TabsContent value="programs">
          <ProgramsManager institutionId={institution.id} institutionType={institution.tipo} />
        </TabsContent>
        <TabsContent value="subjects">
          <BaseSubjectsManager institutionId={institution.id} institutionType={institution.tipo} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
