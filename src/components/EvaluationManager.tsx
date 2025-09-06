"use client";

import React, { useState } from 'react';
import type { Evaluation } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ClipboardList, PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface EvaluationManagerProps {
  evaluations: Evaluation[];
  setEvaluations: React.Dispatch<React.SetStateAction<Evaluation[]>>;
  activeEvaluationId: string | null;
  setActiveEvaluationId: React.Dispatch<React.SetStateAction<string | null>>;
}

export function EvaluationManager({ evaluations, setEvaluations, activeEvaluationId, setActiveEvaluationId }: EvaluationManagerProps) {
  const [newEvaluationName, setNewEvaluationName] = useState('');
  const { toast } = useToast();

  const handleAddEvaluation = () => {
    if (newEvaluationName.trim() === '') {
      toast({ variant: 'destructive', title: 'Hata', description: 'Lütfen geçerli bir değerlendirme adı girin.' });
      return;
    }
    const newEvaluation: Evaluation = {
      id: `eval-${crypto.randomUUID()}`,
      name: newEvaluationName.trim(),
      createdAt: new Date().toISOString(),
      learningObjectives: [],
      students: [],
    };
    setEvaluations(prev => [...prev, newEvaluation]);
    setActiveEvaluationId(newEvaluation.id);
    setNewEvaluationName('');
    toast({ title: 'Başarılı', description: `"${newEvaluation.name}" oluşturuldu.` });
  };
  
  const handleDeleteEvaluation = () => {
    if (!activeEvaluationId) return;

    const evaluationToDelete = evaluations.find(e => e.id === activeEvaluationId);
    if (!evaluationToDelete) return;

    setEvaluations(prev => {
        const remaining = prev.filter(e => e.id !== activeEvaluationId);
        // If there are other evaluations, set the first one as active. Otherwise, null.
        const nextActiveId = remaining.length > 0 ? remaining[0].id : null;
        setActiveEvaluationId(nextActiveId);
        return remaining;
    });

    toast({ title: 'Değerlendirme Silindi', description: `"${evaluationToDelete.name}" silindi.` });
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <ClipboardList className="h-6 w-6" />
          Değerlendirmelerim
        </CardTitle>
        <CardDescription>Sınavları ve sınıfları yönetin. Aktif değerlendirmeyi seçin veya yeni bir tane oluşturun.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 space-y-2">
            <label className="text-sm font-medium">Aktif Değerlendirme</label>
            <Select 
                onValueChange={setActiveEvaluationId} 
                value={activeEvaluationId || ''}
                disabled={evaluations.length === 0}
            >
              <SelectTrigger>
                <SelectValue placeholder="Bir değerlendirme seçin..." />
              </SelectTrigger>
              <SelectContent>
                {evaluations.map(e => (
                  <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1 space-y-2">
             <label htmlFor="new-evaluation-name" className="text-sm font-medium">Yeni Değerlendirme Adı</label>
            <div className="flex gap-2">
              <Input
                id="new-evaluation-name"
                placeholder="Örn: 9-A Matematik 1. Yazılı"
                value={newEvaluationName}
                onChange={e => setNewEvaluationName(e.target.value)}
              />
              <Button onClick={handleAddEvaluation}>
                <PlusCircle className="mr-2 h-4 w-4" /> Ekle
              </Button>
            </div>
          </div>
        </div>
         {activeEvaluationId && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="mt-2">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Aktif Değerlendirmeyi Sil
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Bu eylem geri alınamaz. Bu, değerlendirmenizi ve tüm ilişkili öğrenme hedeflerini ve öğrenci verilerini kalıcı olarak silecektir.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>İptal</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteEvaluation}>Sil</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        )}
      </CardContent>
    </Card>
  );
}
