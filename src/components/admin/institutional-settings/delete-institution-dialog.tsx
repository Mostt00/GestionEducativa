'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { reauthenticateUser } from '@/lib/user-actions';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  institutionName: string;
}

export function DeleteInstitutionDialog({ isOpen, onClose, onConfirm, institutionName }: Props) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { toast } = useToast();

  const handleConfirm = async () => {
    if (!password) {
        setError("La contraseña es requerida para confirmar.");
        return;
    }
    setIsDeleting(true);
    setError('');
    try {
        await reauthenticateUser(password);
        await onConfirm();
        toast({ title: 'Éxito', description: `La institución "${institutionName}" ha sido eliminada.` });
    } catch (err: any) {
        console.error("Error on delete:", err);
        if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
            setError('La contraseña es incorrecta.');
        } else {
            setError('Ocurrió un error inesperado. Por favor, inténtelo de nuevo.');
        }
        toast({ variant: 'destructive', title: 'Error de autenticación', description: 'No se pudo verificar tu identidad.' });
    } finally {
        setIsDeleting(false);
        setPassword('');
        if (!error) onClose();
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer. Esto eliminará permanentemente la institución{' '}
            <span className="font-bold">{institutionName}</span> y todos sus datos asociados (periodos, sedes, etc.).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-4">
            <Label htmlFor="password">Para confirmar, introduce tu contraseña:</Label>
            <Input 
                id="password" 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose} disabled={isDeleting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isDeleting || !password} className="bg-destructive hover:bg-destructive/90">
            {isDeleting ? "Eliminando..." : "Sí, eliminar institución"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
