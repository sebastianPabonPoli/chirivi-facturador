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
        console.error("Error fetching settings:", error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch restaurant settings.',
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
        title: 'Success',
        description: 'Restaurant information updated successfully.',
      });
    } catch (error) {
      console.error("Error saving settings:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save the settings.',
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
        <h1 className="font-headline text-4xl font-bold text-primary">Settings</h1>
        <p className="font-sans text-muted-foreground mt-1">Manage your restaurant's information.</p>
      </header>
      <div className="max-w-2xl mx-auto">
        <Card>
            <CardHeader>
                <CardTitle>Restaurant Details</CardTitle>
                <CardDescription>This information will appear on your invoices.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="name">Restaurant Name</Label>
                    <Input id="name" value={info.name} onChange={handleInputChange} placeholder="e.g., Chirivi Restaurant" disabled={isSaving} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" value={info.address} onChange={handleInputChange} placeholder="e.g., 123 Culinary Lane, Food City" disabled={isSaving} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="email">Contact Email</Label>
                    <Input id="email" type="email" value={info.email} onChange={handleInputChange} placeholder="e.g., contact@chirivi.com" disabled={isSaving} />
                </div>
            </CardContent>
            <CardFooter>
                 <Button onClick={handleSaveChanges} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
