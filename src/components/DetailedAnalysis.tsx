"use client";

import React, { useMemo } from 'react';
import type { LearningObjective, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calculator } from 'lucide-react';

interface DetailedAnalysisProps {
  objectives: LearningObjective[];
  students: Student[];
}

interface StudentStats {
  student: Student;
  totalScore: number;
  percentage: number;
  zScore: number | null;
  tScore: number | null;
}

interface ObjectiveStats {
  objective: LearningObjective;
  average: number;
  stdDev: number;
}

const calculateStdDev = (array: number[], mean: number): number => {
  if (array.length < 2) return 0;
  const variance = array.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (array.length - 1);
  return Math.sqrt(variance);
};

export function DetailedAnalysis({ objectives, students }: DetailedAnalysisProps) {
  const analysis = useMemo(() => {
    if (students.length === 0 || objectives.length === 0) {
      return {
        overallStats: null,
        studentAnalyses: [],
        objectiveAnalyses: [],
        scoreDistribution: [],
      };
    }

    const totalMaxScore = objectives.reduce((sum, obj) => sum + obj.maxScore, 0);

    const studentAnalyses: StudentStats[] = students.map(student => {
      const totalScore = objectives.reduce((sum, obj) => sum + (student.scores[obj.id] || 0), 0);
      const percentage = totalMaxScore > 0 ? (totalScore / totalMaxScore) * 100 : 0;
      return { student, totalScore, percentage, zScore: null, tScore: null };
    });

    const totalScores = studentAnalyses.map(s => s.percentage);
    const overallAverage = totalScores.reduce((sum, score) => sum + score, 0) / students.length;
    const overallStdDev = calculateStdDev(totalScores, overallAverage);

    // Add Z and T scores to student analyses
    studentAnalyses.forEach(analysis => {
      if (overallStdDev > 0) {
        analysis.zScore = (analysis.percentage - overallAverage) / overallStdDev;
        analysis.tScore = 10 * analysis.zScore + 50;
      }
    });

    const objectiveAnalyses: ObjectiveStats[] = objectives.map(obj => {
      const scores = students.map(s => (s.scores[obj.id] || 0));
      const average = scores.reduce((a, b) => a + b, 0) / students.length;
      const stdDev = calculateStdDev(scores, average);
      return { objective: obj, average, stdDev };
    });
    
    // Calculate score distribution for the bar chart
    const scoreDistribution = studentAnalyses.reduce((acc, { percentage }) => {
      const range = Math.floor(percentage / 10) * 10;
      const rangeLabel = `${range}-${range + 9}`;
      const existing = acc.find(item => item.name === rangeLabel);
      if (existing) {
        existing.öğrenciSayısı++;
      } else {
        acc.push({ name: rangeLabel, öğrenciSayısı: 1 });
      }
      return acc;
    }, [] as { name: string; öğrenciSayısı: number }[]).sort((a,b) => parseInt(a.name.split('-')[0]) - parseInt(b.name.split('-')[0]));


    return {
      overallStats: { average: overallAverage, stdDev: overallStdDev, totalMaxScore },
      studentAnalyses,
      objectiveAnalyses,
      scoreDistribution,
    };

  }, [students, objectives]);

  const { overallStats, studentAnalyses, objectiveAnalyses, scoreDistribution } = analysis;

  if (!overallStats) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <Calculator className="h-6 w-6" />
            Detaylı Analiz
          </CardTitle>
          <CardDescription>Analiz için yeterli veri bulunmamaktadır.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-4">Lütfen öğrenci ve öğrenme hedefi ekleyin.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Calculator className="h-6 w-6" />
          Detaylı Analiz
        </CardTitle>
        <CardDescription>Sınavın ölçme ve değerlendirme metriklerine göre analizi.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
            <TabsTrigger value="student-analysis">Öğrenci Analizi</TabsTrigger>
            <TabsTrigger value="objective-analysis">Hedef Analizi</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6 pt-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Sınıf Ortalaması</p>
                <p className="text-2xl font-bold">{overallStats.average.toFixed(2)}%</p>
              </div>
              <div className="p-4 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Standart Sapma</p>
                <p className="text-2xl font-bold">{overallStats.stdDev.toFixed(2)}</p>
              </div>
              <div className="p-4 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Öğrenci Sayısı</p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
              <div className="p-4 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Maksimum Puan</p>
                <p className="text-2xl font-bold">{overallStats.totalMaxScore}</p>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-2 text-center">Genel Başarı Dağılımı</h4>
              <div className="w-full h-80">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scoreDistribution} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="öğrenciSayısı" fill="var(--color-chart-1)" name="Öğrenci Sayısı" />
                    </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="student-analysis">
             <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Öğrenci</TableHead>
                    <TableHead className="text-right">Toplam Puan</TableHead>
                    <TableHead className="text-right">Başarı Yüzdesi</TableHead>
                    <TableHead className="text-right">Z-Puanı</TableHead>
                    <TableHead className="text-right">T-Puanı</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentAnalyses.map(({ student, totalScore, percentage, zScore, tScore }) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell className="text-right">{totalScore} / {overallStats.totalMaxScore}</TableCell>
                      <TableCell className="text-right">{percentage.toFixed(2)}%</TableCell>
                      <TableCell className="text-right">{zScore !== null ? zScore.toFixed(2) : 'N/A'}</TableCell>
                      <TableCell className="text-right">{tScore !== null ? tScore.toFixed(2) : 'N/A'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="objective-analysis">
             <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Öğrenme Hedefi</TableHead>
                    <TableHead className="text-right">Ortalama Puan</TableHead>
                    <TableHead className="text-right">Ortalama Başarı</TableHead>
                    <TableHead className="text-right">Standart Sapma</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {objectiveAnalyses.map(({ objective, average, stdDev }) => (
                    <TableRow key={objective.id}>
                      <TableCell className="font-medium">{objective.name}</TableCell>
                      <TableCell className="text-right">{average.toFixed(2)} / {objective.maxScore}</TableCell>
                      <TableCell className="text-right">{objective.maxScore > 0 ? ((average/objective.maxScore)*100).toFixed(2) : 0}%</TableCell>
                      <TableCell className="text-right">{stdDev.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
