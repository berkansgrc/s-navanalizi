"use client";

import React, { useMemo } from 'react';
import type { LearningObjective, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { BarChart3 } from 'lucide-react';

interface PerformanceDashboardProps {
  objectives: LearningObjective[];
  students: Student[];
  masteryThreshold: number;
}

export function PerformanceDashboard({ objectives, students, masteryThreshold }: PerformanceDashboardProps) {

  const analysis = useMemo(() => {
    if (students.length === 0 || objectives.length === 0) {
      return { objectiveAverages: [], studentMastery: [] };
    }

    const objectiveAverages = objectives.map(obj => {
      if(obj.questionCount === 0) return { name: obj.name, average: 0 };
      const scores = students.map(s => (s.scores[obj.id] || 0) / obj.questionCount * 100);
      const average = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      return { name: obj.name, average: Math.round(average) };
    });

    const studentMastery = students.map(student => {
      const masteredCount = objectives.reduce((count, obj) => {
        if(obj.questionCount === 0) return count;
        const scorePercentage = (student.scores[obj.id] || 0) / obj.questionCount * 100;
        return scorePercentage >= masteryThreshold ? count + 1 : count;
      }, 0);
      const masteryPercentage = objectives.length > 0 ? (masteredCount / objectives.length) * 100 : 0;
      return { name: student.name, mastery: Math.round(masteryPercentage) };
    });

    return { objectiveAverages, studentMastery };
  }, [students, objectives, masteryThreshold]);

  const { objectiveAverages, studentMastery } = analysis;

  const getProgressColor = (value: number) => {
    if (value < 40) return "bg-red-500";
    if (value < masteryThreshold) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <BarChart3 className="h-6 w-6" />
          Performans Analizi
        </CardTitle>
        <CardDescription>Uzmanlık, %{masteryThreshold} ve üzeri başarı için hesaplanır.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">Hedef Ortalamaları</h3>
          <div className="space-y-3">
            {objectiveAverages.length > 0 ? objectiveAverages.map(obj => (
              <div key={obj.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{obj.name}</span>
                  <span className="text-muted-foreground">{obj.average}%</span>
                </div>
                <Progress value={obj.average} indicatorClassName={getProgressColor(obj.average)} />
              </div>
            )) : <p className="text-sm text-muted-foreground text-center">Analiz edilecek veri yok.</p>}
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-3">Öğrenci Uzmanlığı</h3>
          <div className="space-y-3">
            {studentMastery.length > 0 ? studentMastery.map(stu => (
              <div key={stu.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{stu.name}</span>
                  <span className="text-muted-foreground">{stu.mastery}%</span>
                </div>
                <Progress value={stu.mastery} indicatorClassName={getProgressColor(stu.mastery)} />
              </div>
            )) : <p className="text-sm text-muted-foreground text-center">Analiz edilecek veri yok.</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
