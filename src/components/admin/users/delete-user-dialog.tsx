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
import type { User } from '@/lib/types';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { deleteUser as deleteUserAction } from '@/lib/user-actions';
import { reauthenticateUser } from '@/lib/user-actions';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface DeleteUserDialogProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteUserDialog({ user, isOpen, onClose, onConfirm }: DeleteUserDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!password) {
        setError("La contraseña es requerida para confirmar.");
        return;
    }
    setIsDeleting(true);
    setError('');

    try {
        // First, re-authenticate the admin user to authorize this sensitive operation
        await reauthenticateUser(password);
        
        // Then, proceed with the actual deletion
        await deleteUserAction(user.uid);

        toast({
            title: "Usuario Eliminado",
            description: `${user.name} ha sido eliminado permanentemente.`,
        });
        onConfirm(); // This will trigger a state update in the parent component
    } catch (err: any) {
        console.error("Error deleting user:", err);
        if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
            setError('La contraseña de administrador es incorrecta.');
        } else {
            setError('Ocurrió un error inesperado al eliminar el usuario.');
        }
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
            Esta acción no se puede deshacer. Esto eliminará permanentemente la cuenta de{' '}
            <span className="font-bold">{user.name}</span> y borrará sus datos de nuestros servidores.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-4">
            <Label htmlFor="admin-password">Para confirmar, introduce tu contraseña de administrador:</Label>
            <Input 
                id="admin-password" 
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="••••••••" 
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose} disabled={isDeleting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={isDeleting || !password} className="bg-destructive hover:bg-destructive/90">
            {isDeleting ? "Eliminando..." : "Sí, eliminar usuario"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
