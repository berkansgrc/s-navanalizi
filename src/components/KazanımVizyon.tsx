"use client";

import { useState, useMemo } from 'react';
import type { LearningObjective, Student, Evaluation } from '@/lib/types';
import { ObjectiveManager } from '@/components/ObjectiveManager';
import { StudentTable } from '@/components/StudentTable';
import { PerformanceDashboard } from '@/components/PerformanceDashboard';
import { ActionPanel } from '@/components/ActionPanel';
import { DetailedAnalysis } from './DetailedAnalysis';
import { EvaluationManager } from './EvaluationManager';


const MASTERY_THRESHOLD = 70;

const createNewEvaluation = (name: string): Evaluation => ({
  id: `eval-${crypto.randomUUID()}`,
  name,
  createdAt: new Date().toISOString(),
  learningObjectives: [],
  students: [],
});

const initialEvaluations: Evaluation[] = [
    {
        id: 'eval-initial-1',
        name: 'Örnek Değerlendirme',
        createdAt: new Date().toISOString(),
        learningObjectives: [
          { id: 'obj-1', name: 'Okuduğunu Anlama', description: 'Yazılı metni anlayabilir ve yorumlayabilir.', maxScore: 20 },
          { id: 'obj-2', name: 'Cebirsel Denklemler', description: 'Lineer ve ikinci dereceden denklemleri çözebilir.', maxScore: 30 },
          { id: 'obj-3', name: 'Tarihsel Analiz', description: 'Tarihsel olayları ve kaynakları analiz edebilir.', maxScore: 25 },
          { id: 'obj-4', name: 'Fotosentez Süreci', description: 'Fotosentezin adımlarını ve önemini açıklayabilir.', maxScore: 25 },
        ],
        students: [
          { id: 'stu-1', name: 'Ayşe Yılmaz', scores: { 'obj-1': 18, 'obj-2': 25, 'obj-3': 20, 'obj-4': 22 } },
          { id: 'stu-2', name: 'Barış Kaya', scores: { 'obj-1': 15, 'obj-2': 18, 'obj-3': 22, 'obj-4': 19 } },
          { id: 'stu-3', name: 'Cem Demir', scores: { 'obj-1': 20, 'obj-2': 15, 'obj-3': 18, 'obj-4': 15 } },
          { id: 'stu-4', name: 'Deniz Arslan', scores: { 'obj-1': 12, 'obj-2': 28, 'obj-3': 24, 'obj-4': 23 } },
          { id: 'stu-5', name: 'Elif Şahin', scores: { 'obj-1': 16, 'obj-2': 22, 'obj-3': 19, 'obj-4': 21 } },
        ]
    }
];


export default function KazanımVizyon() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>(initialEvaluations);
  const [activeEvaluationId, setActiveEvaluationId] = useState<string | null>(initialEvaluations[0]?.id || null);

  const activeEvaluation = useMemo(() => {
    return evaluations.find(e => e.id === activeEvaluationId);
  }, [evaluations, activeEvaluationId]);


  const updateActiveEvaluation = (updatedData: Partial<Evaluation>) => {
    if (!activeEvaluationId) return;

    setEvaluations(prevEvals => 
        prevEvals.map(e => 
            e.id === activeEvaluationId ? { ...e, ...updatedData } : e
        )
    );
  };

  const handleSetObjectives = (objectives: LearningObjective[]) => {
    // When an objective is deleted, also remove scores for it from all students
    const currentStudents = activeEvaluation?.students || [];
    const updatedStudents = currentStudents.map(student => {
        const newScores: { [objectiveId: string]: number } = {};
        objectives.forEach(obj => {
          if (student.scores[obj.id] !== undefined) {
            newScores[obj.id] = student.scores[obj.id];
          }
        });
        return { ...student, scores: newScores };
      });
      
    updateActiveEvaluation({ learningObjectives: objectives, students: updatedStudents });
  };
  
  const handleSetStudents = (students: Student[] | ((prev: Student[]) => Student[])) => {
    const newStudents = typeof students === 'function' 
      ? students(activeEvaluation?.students || []) 
      : students;
    updateActiveEvaluation({ students: newStudents });
  };


  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-slate-800">KazanımVizyon</h1>
          <p className="text-muted-foreground">Öğrenci Performans Analiz Aracı</p>
        </div>
      </header>

      <EvaluationManager
        evaluations={evaluations}
        setEvaluations={setEvaluations}
        activeEvaluationId={activeEvaluationId}
        setActiveEvaluationId={setActiveEvaluationId}
      />
      
      {activeEvaluation ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-8">
              <ObjectiveManager 
                key={`${activeEvaluation.id}-objectives`}
                objectives={activeEvaluation.learningObjectives} 
                setObjectives={handleSetObjectives} 
              />
              <StudentTable 
                key={`${activeEvaluation.id}-students`}
                objectives={activeEvaluation.learningObjectives} 
                students={activeEvaluation.students} 
                setStudents={handleSetStudents} 
              />
            </div>
            <div className="lg:col-span-1 space-y-8">
              <PerformanceDashboard 
                objectives={activeEvaluation.learningObjectives} 
                students={activeEvaluation.students} 
                masteryThreshold={MASTERY_THRESHOLD} 
              />
              <ActionPanel 
                objectives={activeEvaluation.learningObjectives} 
                students={activeEvaluation.students}
              />
            </div>
          </div>
          
          <DetailedAnalysis 
            objectives={activeEvaluation.learningObjectives} 
            students={activeEvaluation.students} 
          />
        </>
      ) : (
        <div className="text-center py-16 bg-card border rounded-lg">
            <h2 className="text-2xl font-semibold text-muted-foreground">Başlamak için bir değerlendirme seçin veya yeni bir tane oluşturun.</h2>
        </div>
      )}

    </div>
  );
}
