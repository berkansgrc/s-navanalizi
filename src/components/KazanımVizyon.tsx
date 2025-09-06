"use client";

import { useState } from 'react';
import type { LearningObjective, Student } from '@/lib/types';
import { ObjectiveManager } from '@/components/ObjectiveManager';
import { StudentTable } from '@/components/StudentTable';
import { PerformanceDashboard } from '@/components/PerformanceDashboard';
import { ActionPanel } from '@/components/ActionPanel';
import { DetailedAnalysis } from './DetailedAnalysis';

const MASTERY_THRESHOLD = 70;

const initialObjectives: LearningObjective[] = [
  { id: 'obj-1', name: 'Okuduğunu Anlama', description: 'Yazılı metni anlayabilir ve yorumlayabilir.', maxScore: 20 },
  { id: 'obj-2', name: 'Cebirsel Denklemler', description: 'Lineer ve ikinci dereceden denklemleri çözebilir.', maxScore: 30 },
  { id: 'obj-3', name: 'Tarihsel Analiz', description: 'Tarihsel olayları ve kaynakları analiz edebilir.', maxScore: 25 },
  { id: 'obj-4', name: 'Fotosentez Süreci', description: 'Fotosentezin adımlarını ve önemini açıklayabilir.', maxScore: 25 },
];

const initialStudents: Student[] = [
  { id: 'stu-1', name: 'Ayşe Yılmaz', branch: '9-A', scores: { 'obj-1': 18, 'obj-2': 25, 'obj-3': 20, 'obj-4': 22 } },
  { id: 'stu-2', name: 'Barış Kaya', branch: '9-A', scores: { 'obj-1': 15, 'obj-2': 18, 'obj-3': 22, 'obj-4': 19 } },
  { id: 'stu-3', name: 'Cem Demir', branch: '9-B', scores: { 'obj-1': 20, 'obj-2': 15, 'obj-3': 18, 'obj-4': 15 } },
  { id: 'stu-4', name: 'Deniz Arslan', branch: '9-B', scores: { 'obj-1': 12, 'obj-2': 28, 'obj-3': 24, 'obj-4': 23 } },
  { id: 'stu-5', name: 'Elif Şahin', branch: '9-A', scores: { 'obj-1': 16, 'obj-2': 22, 'obj-3': 19, 'obj-4': 21 } },
];

export default function KazanımVizyon() {
  const [objectives, setObjectives] = useState<LearningObjective[]>(initialObjectives);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  
  const handleSetObjectives = (newObjectives: LearningObjective[]) => {
    // When an objective is deleted, also remove scores for it from all students
    const updatedStudents = students.map(student => {
        const newScores: { [objectiveId: string]: number } = {};
        newObjectives.forEach(obj => {
          if (student.scores[obj.id] !== undefined) {
            newScores[obj.id] = student.scores[obj.id];
          }
        });
        return { ...student, scores: newScores };
      });
      
    setObjectives(newObjectives);
    setStudents(updatedStudents);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-slate-800">KazanımVizyon</h1>
          <p className="text-muted-foreground">Öğrenci Performans Analiz Aracı</p>
        </div>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
          <ObjectiveManager 
            objectives={objectives} 
            setObjectives={handleSetObjectives} 
          />
          <StudentTable 
            objectives={objectives} 
            students={students} 
            setStudents={setStudents} 
          />
        </div>
        <div className="lg:col-span-1 space-y-8">
          <PerformanceDashboard 
            objectives={objectives} 
            students={students} 
            masteryThreshold={MASTERY_THRESHOLD} 
          />
          <ActionPanel 
            objectives={objectives} 
            students={students}
          />
        </div>
      </div>
      
      <DetailedAnalysis 
        objectives={objectives} 
        students={students} 
      />
    </div>
  );
}
