'use client';

import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase';
import { listenToNews, updateNewsItem } from '@/lib/news-actions';
import type { NewsItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Save, Upload } from 'lucide-react';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { PopulateNewsButton } from '@/components/admin/news/populate-news-button';

type EditableNewsItem = Omit<NewsItem, 'id'> & { imageFile?: File; imagePreview?: string };

export default function AdminNewsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingItems, setEditingItems] = useState<Record<string, EditableNewsItem>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (!firestore) return;

    const unsubscribe = listenToNews(
      firestore,
      (newsData) => {
        setNews(newsData);
        setEditingItems(
          newsData.reduce((acc, item) => ({ ...acc, [item.id]: item }), {})
        );
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching news:', error);
        toast({
          variant: 'destructive',
          title: 'Error al cargar noticias',
          description: 'No se pudieron obtener las noticias de Firestore.',
        });
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, toast]);

  const handleInputChange = (id: string, field: keyof NewsItem, value: string) => {
    setEditingItems((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  const handleImageChange = (id: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setEditingItems((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          imageFile: file,
          imagePreview: URL.createObjectURL(file),
        },
      }));
    }
  };

  const handleSave = async (id: string) => {
    if (!firestore) return;
    setSavingId(id);
    const itemToSave = editingItems[id];

    try {
      await updateNewsItem(firestore, id, itemToSave);
      toast({
        title: 'Noticia actualizada',
        description: `El artículo "${itemToSave.title}" ha sido guardado.`,
      });
      // Clear the preview and file after successful upload
      setEditingItems(prev => ({
        ...prev,
        [id]: {
          ...prev[id],
          imageFile: undefined,
          imagePreview: undefined
        }
      }));

    } catch (error) {
      console.error('Error saving news item:', error);
      toast({
        variant: 'destructive',
        title: 'Error al guardar',
        description: 'No se pudo actualizar la noticia.',
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
       <div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            Gestión de Noticias
        </h1>
        <p className="text-muted-foreground">
            Edita el contenido del carrusel de noticias principal.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({length: 3}).map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-32 w-full" />
                        <div className="space-y-4 mt-4">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-10 w-24 ml-auto" />
                    </CardFooter>
                </Card>
            ))}
        </div>
      ) : (
        <>
            {news.length === 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>No hay noticias</CardTitle>
                        <CardDescription>
                            La base de datos de noticias está vacía. Puedes poblarla con los datos de ejemplo iniciales.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <PopulateNewsButton />
                    </CardContent>
                </Card>
            )}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {news.map((item) => {
                    const editedItem = editingItems[item.id] || item;
                    return (
                    <Card key={item.id}>
                        <CardHeader>
                          <CardTitle className="leading-tight">{editedItem.title}</CardTitle>
                          <CardDescription>
                            Gestiona el contenido de esta tarjeta.
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                              <Label>Imagen Actual</Label>
                              <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                                  <Image
                                  src={editedItem.imagePreview || editedItem.src}
                                  alt={editedItem.title}
                                  fill
                                  className="object-cover"
                                  />
                              </div>
                              <Input id={`picture-upload-${item.id}`} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageChange(item.id, e)} />
                              <Label htmlFor={`picture-upload-${item.id}`} className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 text-center w-full">
                                  <Upload className="mr-2 h-4 w-4" />
                                  Cambiar Imagen
                              </Label>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor={`title-${item.id}`}>Título</Label>
                                <Input
                                id={`title-${item.id}`}
                                value={editedItem.title}
                                onChange={(e) => handleInputChange(item.id, 'title', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor={`category-${item.id}`}>Categoría (Párrafo pequeño)</Label>
                                <Input
                                id={`category-${item.id}`}
                                value={editedItem.category}
                                onChange={(e) => handleInputChange(item.id, 'category', e.target.value)}
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                        <Button
                            className="ml-auto"
                            onClick={() => handleSave(item.id)}
                            disabled={savingId === item.id}
                        >
                            {savingId === item.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                            <Save className="mr-2 h-4 w-4" />
                            )}
                            Guardar
                        </Button>
                        </CardFooter>
                    </Card>
                    );
                })}
            </div>
        </>
      )}
    </div>
  );
}
