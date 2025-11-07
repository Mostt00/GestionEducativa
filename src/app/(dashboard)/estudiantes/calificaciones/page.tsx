'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAuth, useFirestore } from '@/firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import type { User, BaseSubject, Institution } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function GradesPage() {
  const { user: firebaseUser, loading: authLoading } = useAuth();
  const firestore = useFirestore();
  const [subjects, setSubjects] = useState<BaseSubject[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !firebaseUser || !firestore) {
      return;
    }

    const fetchUserAndSubjects = async () => {
      setIsLoading(true);
      try {
        const userDocRef = doc(firestore, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          const userData = userDoc.data() as User;
          
          if (userData.role === 'student' && userData.institutionId && userData.programaId && userData.periodoId) {
            const instDocRef = doc(firestore, 'institutions', userData.institutionId);
            const instDoc = await getDoc(instDocRef);
            
            if (instDoc.exists()) {
              const institution = instDoc.data() as Institution;
              let subjectsQuery;
              const baseQueryConditions = [
                  where('programaId', '==', userData.programaId),
                  where('periodoId', '==', userData.periodoId)
              ];

              if (institution.tipo === 'universidad' && userData.semestre) {
                // For university students, filter by semester as well
                subjectsQuery = query(
                  collection(firestore, `institutions/${userData.institutionId}/materias_base`),
                  ...baseQueryConditions,
                  where('semestre', '==', userData.semestre)
                );
              } else {
                // For school students, just filter by program and period
                 subjectsQuery = query(
                  collection(firestore, `institutions/${userData.institutionId}/materias_base`),
                  ...baseQueryConditions
                );
              }
              
              const subjectsSnapshot = await getDocs(subjectsQuery);
              const subjectsData = subjectsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BaseSubject));
              setSubjects(subjectsData);

            }
          }
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserAndSubjects();
  }, [authLoading, firebaseUser, firestore]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Mis Calificaciones</CardTitle>
          <CardDescription>
            Revisa las calificaciones y el progreso de todas tus materias.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre de la Materia</TableHead>
                <TableHead>Código</TableHead>
                <TableHead>Calificación Actual</TableHead>
                <TableHead className="text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-28 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : subjects.length > 0 ? (
                subjects.map((subject) => (
                  <TableRow key={subject.id}>
                    <TableCell className="font-medium">{subject.nombre}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{subject.codigo}</Badge>
                    </TableCell>
                    <TableCell>N/A</TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm" disabled>
                        <Link href={`#`}>
                          Ver Detalles <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">
                    No hay materias asignadas a tu programa y período académico actuales.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
