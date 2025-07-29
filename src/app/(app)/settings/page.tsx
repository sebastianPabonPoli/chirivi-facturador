'use client';

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { RestaurantInfo } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function SettingsPage() {
  const [info, setInfo] = useState<Partial<RestaurantInfo>>({
    name: '',
    address: '',
    email: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const docRef = doc(firestore, 'settings', 'restaurantInfo');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setInfo(docSnap.data() as RestaurantInfo);
        }
      } catch (error) {
        console.error("Error al obtener la configuración:", error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudo obtener la configuración del restaurante.',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, [toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setInfo(prev => ({ ...prev, [id]: value }));
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      const docRef = doc(firestore, 'settings', 'restaurantInfo');
      await setDoc(docRef, info, { merge: true });
      toast({
        title: 'Éxito',
        description: 'La información del restaurante se actualizó correctamente.',
      });
    } catch (error) {
      console.error("Error al guardar la configuración:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo guardar la configuración.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-1rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="font-headline text-4xl font-bold text-primary">Ajustes</h1>
        <p className="font-sans text-muted-foreground mt-1">Administra la información de tu restaurante.</p>
      </header>
      <div className="max-w-2xl mx-auto">
        <Card>
            <CardHeader>
                <CardTitle>Detalles del Restaurante</CardTitle>
                <CardDescription>Esta información aparecerá en tus facturas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="name">Nombre del Restaurante</Label>
                    <Input id="name" value={info.name} onChange={handleInputChange} placeholder="Ej., Restaurante Chirivi" disabled={isSaving} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="address">Dirección</Label>
                    <Input id="address" value={info.address} onChange={handleInputChange} placeholder="Ej., Calle Falsa 123, Ciudad Comida" disabled={isSaving} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="email">Correo de Contacto</Label>
                    <Input id="email" type="email" value={info.email} onChange={handleInputChange} placeholder="Ej., contacto@chirivi.com" disabled={isSaving} />
                </div>
            </CardContent>
            <CardFooter>
                 <Button onClick={handleSaveChanges} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
