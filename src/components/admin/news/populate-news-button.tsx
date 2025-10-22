'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { populateInitialNews } from '@/lib/news-actions';
import { Loader2, Sparkles } from 'lucide-react';

export function PopulateNewsButton() {
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handlePopulate = async () => {
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'La instancia de Firestore no está disponible.',
      });
      return;
    }
    setIsLoading(true);
    try {
      await populateInitialNews(firestore);
      toast({
        title: '¡Noticias pobladas!',
        description: 'Se han añadido los datos de ejemplo a Firestore.',
      });
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error al poblar',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={handlePopulate} disabled={isLoading}>
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      Poblar con Datos de Ejemplo
    </Button>
  );
}
