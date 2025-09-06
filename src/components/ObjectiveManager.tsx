"use client";

import React, { useState } from 'react';
import type { LearningObjective } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BookMarked, PlusCircle, Trash2, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';

interface ObjectiveManagerProps {
  objectives: LearningObjective[];
  setObjectives: (objectives: LearningObjective[]) => void;
}

export function ObjectiveManager({ objectives, setObjectives }: ObjectiveManagerProps) {
  const [newObjectiveName, setNewObjectiveName] = useState('');
  const [newObjectiveDescription, setNewObjectiveDescription] = useState('');
  const [newObjectiveQuestionCount, setNewObjectiveQuestionCount] = useState<number | '' >('');
  const { toast } = useToast();

  const handleAddObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (newObjectiveName.trim() === '' || newObjectiveQuestionCount === '' || newObjectiveQuestionCount <= 0) {
      toast({
        variant: 'destructive',
        title: 'Hata',
        description: 'Hedef adı ve geçerli bir soru sayısı (0\'dan büyük) girilmelidir.',
      });
      return;
    }
    const newObjective: LearningObjective = {
      id: `obj-${crypto.randomUUID()}`,
      name: newObjectiveName.trim(),
      description: newObjectiveDescription.trim(),
      questionCount: newObjectiveQuestionCount,
    };
    setObjectives([...objectives, newObjective]);
    setNewObjectiveName('');
    setNewObjectiveDescription('');
    setNewObjectiveQuestionCount('');
    toast({
      title: 'Başarılı',
      description: `"${newObjective.name}" hedefi eklendi.`,
    });
  };

  const handleRemoveObjective = (id: string) => {
    const objectiveToRemove = objectives.find(obj => obj.id === id);
    setObjectives(objectives.filter(obj => obj.id !== id));
    if (objectiveToRemove) {
      toast({
        title: 'Hedef Kaldırıldı',
        description: `"${objectiveToRemove.name}" kaldırıldı.`,
      });
    }
  };
  
  const handleDownloadTemplate = () => {
    if (objectives.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Hata',
        description: 'Lütfen önce en az bir öğrenme hedefi ekleyin.',
      });
      return;
    }

    const headers = ['Öğrenci Adı', ...objectives.map(obj => obj.name)];
    const worksheet = XLSX.utils.aoa_to_sheet([headers]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Öğrenci Notları');
    XLSX.writeFile(workbook, 'KazanımVizyon_Şablon.xlsx');
     toast({
      title: 'Şablon İndirildi',
      description: 'Excel şablonu başarıyla oluşturuldu.',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <BookMarked className="h-6 w-6" />
          Öğrenme Hedefleri
        </CardTitle>
        <CardDescription>Değerlendirmeniz için öğrenme hedeflerini, açıklamalarını ve soru sayılarını tanımlayın.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleAddObjective} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="objective-name">Hedef Adı</Label>
              <Input
                id="objective-name"
                placeholder="örn. Lineer Denklemler"
                value={newObjectiveName}
                onChange={e => setNewObjectiveName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="objective-description">Açıklama (İsteğe Bağlı)</Label>
              <Input
                id="objective-description"
                placeholder="Hedefi kısaca açıklayın"
                value={newObjectiveDescription}
                onChange={e => setNewObjectiveDescription(e.target.value)}
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="objective-questions">Soru Sayısı</Label>
              <Input
                id="objective-questions"
                type="number"
                placeholder="örn. 10"
                value={newObjectiveQuestionCount}
                onChange={e => setNewObjectiveQuestionCount(e.target.value === '' ? '' : Number(e.target.value))}
                min="1"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button type="submit" className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" /> Hedef Ekle
            </Button>
            <Button variant="outline" onClick={handleDownloadTemplate} type="button" className="w-full sm:w-auto">
              <Download className="mr-2 h-4 w-4" /> Excel Şablonu İndir
            </Button>
          </div>
        </form>

        <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Mevcut Hedefler</h3>
            {objectives.length > 0 ? (
                <ul className="space-y-2">
                {objectives.map(obj => (
                    <li key={obj.id} className="flex items-start sm:items-center justify-between gap-4 rounded-md border p-3 bg-secondary/50 flex-col sm:flex-row">
                      <div className="flex-1">
                          <p className="font-semibold">{obj.name}</p>
                          <p className="text-sm text-muted-foreground">{obj.description}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                          {obj.questionCount} Soru
                        </span>
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveObjective(obj.id)} aria-label={`${obj.name} hedefini kaldır`}>
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                    </li>
                ))}
                </ul>
            ) : (
                <p className="text-center text-muted-foreground py-4">Başlamak için bir öğrenme hedefi ekleyin.</p>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
