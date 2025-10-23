'use client';

import { useState, useEffect } from 'react';
import type { Institution } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { listenToCollection, createDocument, updateDocument, deleteDocument } from '@/lib/institutional-actions';
import { useToast } from '@/hooks/use-toast';
import { Building, PlusCircle, University, School as SchoolIcon, MoreVertical, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { InstitutionForm } from '@/components/admin/institutional-settings/institution-form';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { DeleteInstitutionDialog } from '@/components/admin/institutional-settings/delete-institution-dialog';

export default function InstitutionalSettingsLandingPage() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [institutionToEdit, setInstitutionToEdit] = useState<Institution | null>(null);
  const [institutionToDelete, setInstitutionToDelete] = useState<Institution | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore) return;
    const unsubscribe = listenToCollection<Institution>(
      firestore,
      'institutions',
      (data) => {
        setInstitutions(data);
        setIsLoading(false);
      },
      (error) => {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [firestore, toast]);
  
  const handleFormSuccess = async (data: Omit<Institution, 'id'>) => {
    if (!firestore) return;
    try {
        if (institutionToEdit) {
            await updateDocument(firestore, 'institutions', institutionToEdit.id, data);
            toast({ title: 'Éxito', description: 'Institución actualizada.' });
        } else {
            await createDocument(firestore, 'institutions', data);
            toast({ title: 'Éxito', description: 'Nueva institución creada.' });
        }
        setIsFormOpen(false);
        setInstitutionToEdit(null);
    } catch (error: any) {
        console.error("Error saving institution:", error);
        toast({ variant: 'destructive', title: 'Error', description: "Ocurrió un error inesperado." });
    }
  };

  const handleAddNew = () => {
    setInstitutionToEdit(null);
    setIsFormOpen(true);
  };

  const handleEdit = (institution: Institution) => {
    setInstitutionToEdit(institution);
    setIsFormOpen(true);
  };

  const handleDeleteRequest = (institution: Institution) => {
    setInstitutionToDelete(institution);
  }

  const handleDeleteConfirm = async () => {
    if (!institutionToDelete || !firestore) return;
    try {
        await deleteDocument(firestore, 'institutions', institutionToDelete.id);
        toast({ title: 'Éxito', description: `La institución "${institutionToDelete.nombre}" ha sido eliminada.` });
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error al eliminar', description: error.message });
    } finally {
        setInstitutionToDelete(null);
    }
  };

  if (isFormOpen) {
    return <InstitutionForm 
        institution={institutionToEdit}
        onSuccess={handleFormSuccess} 
        onClose={() => { setIsFormOpen(false); setInstitutionToEdit(null); }} 
    />;
  }

  return (
    <>
      {institutionToDelete && (
        <DeleteInstitutionDialog
            isOpen={!!institutionToDelete}
            onClose={() => setInstitutionToDelete(null)}
            onConfirm={handleDeleteConfirm}
            institutionName={institutionToDelete.nombre}
        />
      )}
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
              Configuración Institucional
            </h1>
            <p className="text-muted-foreground">
              Selecciona una institución para gestionar o añade una nueva.
            </p>
          </div>
          <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Nueva Institución
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-8 w-3/4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-5 w-1/2" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-10 w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : institutions.length === 0 ? (
          <Card className="text-center py-12">
              <CardHeader>
                  <CardTitle>No hay instituciones</CardTitle>
                  <CardDescription>Aún no se ha registrado ninguna institución. ¡Crea la primera!</CardDescription>
              </CardHeader>
              <CardContent>
                  <Button onClick={handleAddNew}>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Crear Institución
                  </Button>
              </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {institutions.map((inst) => (
              <Card key={inst.id}>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div className="flex flex-row items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                {inst.logoUrl ? <img src={inst.logoUrl} alt={inst.nombre} className="h-8 w-8 object-contain" /> : <Building className="h-6 w-6 text-primary" />}
                            </div>
                            <CardTitle className="leading-tight">{inst.nombre}</CardTitle>
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(inst)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDeleteRequest(inst)} className="text-destructive focus:text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Eliminar
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-muted-foreground">
                      {inst.tipo === 'universidad' ? <University className="h-4 w-4"/> : <SchoolIcon className="h-4 w-4"/>}
                      <span className="capitalize">{inst.tipo}</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href={`/admin/configuracion-institucional/${inst.id}`}>
                      Gestionar Institución
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
