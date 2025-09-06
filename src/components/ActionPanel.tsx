"use client";

import type { LearningObjective, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ActionPanelProps {
  objectives: LearningObjective[];
  students: Student[];
}

export function ActionPanel({ objectives, students }: ActionPanelProps) {
  const { toast } = useToast();

  const handleExport = () => {
    const data = { 
      learningObjectives: objectives.map(({id, name, description, maxScore}) => ({id, name, description, maxScore})), 
      students 
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = 'kazanim-vizyon-data.json';
    link.click();
    toast({ title: 'Veriler Dışa Aktarıldı', description: 'İndirilenler klasörünüzü kontrol edin.' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Settings className="h-6 w-6" />
          Eylemler
        </CardTitle>
        <CardDescription>Verileri dışa aktarın.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 pt-4">
          <Button variant="outline" onClick={handleExport} className="w-full" disabled={objectives.length === 0 && students.length === 0}>
            <Download className="mr-2 h-4 w-4" /> Dışa Aktar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
