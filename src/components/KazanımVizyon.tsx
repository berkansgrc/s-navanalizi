"use client";

import { useState } from 'react';
import type { LearningObjective, Student } from '@/lib/types';
import { ObjectiveManager } from '@/components/ObjectiveManager';
import { StudentTable } from '@/components/StudentTable';
import { PerformanceDashboard } from '@/components/PerformanceDashboard';
import { ActionPanel } from '@/components/ActionPanel';

const MASTERY_THRESHOLD = 70;

const initialObjectives: LearningObjective[] = [
  { id: 'obj-1', name: 'Okuduğunu Anlama', description: 'Yazılı metni anlayabilir ve yorumlayabilir.', maxScore: 100 },
  { id: 'obj-2', name: 'Cebirsel Denklemler', description: 'Lineer ve ikinci dereceden denklemleri çözebilir.', maxScore: 100 },
  { id: 'obj-3', name: 'Tarihsel Analiz', description: 'Tarihsel olayları ve kaynakları analiz edebilir.', maxScore: 100 },
];

const initialStudents: Student[] = [
  { id: 'stu-1', name: 'Ayşe', scores: { 'obj-1': 80, 'obj-2': 50, 'obj-3': 60 } },
  { id: 'stu-2', name: 'Barış', scores: { 'obj-1': 60, 'obj-2': 40, 'obj-3': 50 } },
  { id: 'stu-3', name: 'Cem', scores: { 'obj-1': 90, 'obj-2': 30, 'obj-3': 70 } },
  { id: 'stu-4', name: 'Deniz', scores: { 'obj-1': 70, 'obj-2': 40, 'obj-3': 70 } },
];


export default function KazanımVizyon() {
  const [learningObjectives, setLearningObjectives] = useState<LearningObjective[]>(initialObjectives);
  const [students, setStudents] = useState<Student[]>(initialStudents);

  const handleSetObjectives = (objectives: LearningObjective[]) => {
    setLearningObjectives(objectives);
    // When an objective is deleted, also remove scores for it from all students
    setStudents(prevStudents => {
      return prevStudents.map(student => {
        const newScores: { [objectiveId: string]: number } = {};
        objectives.forEach(obj => {
          if (student.scores[obj.id] !== undefined) {
            newScores[obj.id] = student.scores[obj.id];
          }
        });
        return { ...student, scores: newScores };
      });
    });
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
          <ObjectiveManager objectives={learningObjectives} setObjectives={handleSetObjectives} />
          <StudentTable objectives={learningObjectives} students={students} setStudents={setStudents} />
        </div>
        <div className="lg:col-span-1 space-y-8">
          <PerformanceDashboard objectives={learningObjectives} students={students} masteryThreshold={MASTERY_THRESHOLD} />
          <ActionPanel objectives={learningObjectives} students={students} />
        </div>
      </div>
    </div>
  );
}
