"use client";

import React, { useMemo, useRef, useState } from 'react';
import type { LearningObjective, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calculator, Download, Loader2 } from 'lucide-react';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';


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
  difficulty: number;
  discrimination: number | null;
}

const calculateStdDev = (array: number[], mean: number): number => {
  if (array.length < 2) return 0;
  const variance = array.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (array.length - 1);
  return Math.sqrt(variance);
};

const getScoreColor = (value: number, threshold = 0) => {
    if (value > threshold) return "text-green-600 dark:text-green-500";
    if (value < threshold) return "text-red-600 dark:text-red-500";
    return "text-muted-foreground";
};

const getProgressColor = (value: number) => {
    if (value < 40) return "bg-red-500";
    if (value < 70) return "bg-yellow-500";
    return "bg-green-500";
};

export function DetailedAnalysis({ objectives, students }: DetailedAnalysisProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const analysis = useMemo(() => {
    if (students.length < 2 || objectives.length === 0) { // Need at least 2 students for std dev and discrimination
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

    // Sort students by percentage for discrimination index calculation
    studentAnalyses.sort((a, b) => b.percentage - a.percentage);
    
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
    
    // For Discrimination Index: Upper and Lower Groups (27% rule)
    const groupSize = Math.floor(students.length * 0.27);
    const upperGroupAnalyses = groupSize > 0 ? studentAnalyses.slice(0, groupSize) : [];
    const lowerGroupAnalyses = groupSize > 0 ? studentAnalyses.slice(-groupSize) : [];


    const objectiveAnalyses: ObjectiveStats[] = objectives.map(obj => {
      const scores = students.map(s => (s.scores[obj.id] || 0));
      const average = scores.reduce((a, b) => a + b, 0) / students.length;
      const stdDev = calculateStdDev(scores, average);
      const difficulty = obj.maxScore > 0 ? average / obj.maxScore : 0;
      
      let discrimination: number | null = null;
      if (upperGroupAnalyses.length > 0 && lowerGroupAnalyses.length > 0 && obj.maxScore > 0) {
        const upperGroupScores = upperGroupAnalyses.map(sa => sa.student.scores[obj.id] || 0);
        const lowerGroupScores = lowerGroupAnalyses.map(sa => sa.student.scores[obj.id] || 0);
        const upperGroupAverage = upperGroupScores.reduce((a, b) => a + b, 0) / upperGroupScores.length;
        const lowerGroupAverage = lowerGroupScores.reduce((a, b) => a + b, 0) / lowerGroupScores.length;
        discrimination = (upperGroupAverage - lowerGroupAverage) / obj.maxScore;
      }

      return { objective: obj, average, stdDev, difficulty, discrimination };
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

  const handleExportPdf = async () => {
    if (!overallStats) {
      toast({
        variant: 'destructive',
        title: 'Hata',
        description: 'PDF dışa aktarmak için yeterli veri yok.',
      });
      return;
    }
    setIsExporting(true);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const tabs = ['overview', 'student-analysis', 'objective-analysis'];
      const currentActiveTab = activeTab;

      for (let i = 0; i < tabs.length; i++) {
        const tabId = tabs[i];
        
        // Programmatically switch tab
        const trigger = document.querySelector(`button[data-radix-collection-item][value=${tabId}]`) as HTMLElement;
        if(trigger) trigger.click();
        
        // Wait for tab content to render - a small timeout helps
        await new Promise(resolve => setTimeout(resolve, 200));

        const contentElement = document.querySelector(`div[data-radix-collection-item][aria-labelledby=radix-\\:R2lajcrb9aqla\\:-trigger-${tabId}]`) as HTMLElement;
        const input = document.getElementById(`analysis-tab-${tabId}`);
        if (input) {
          const canvas = await html2canvas(input, {
              scale: 2, // Higher scale for better quality
              useCORS: true,
          });
          const imgData = canvas.toDataURL('image/png');
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = pdf.internal.pageSize.getHeight();
          const imgWidth = canvas.width;
          const imgHeight = canvas.height;
          const ratio = imgWidth / imgHeight;
          const newImgWidth = pdfWidth - 20; // with margin
          const newImgHeight = newImgWidth / ratio;
          let position = 10;
          
          if (i > 0) {
            pdf.addPage();
          }
          pdf.addImage(imgData, 'PNG', 10, position, newImgWidth, newImgHeight);
        }
      }

      pdf.save('analiz-raporu.pdf');
      toast({
        title: 'Başarılı',
        description: 'Analiz raporu PDF olarak indirildi.',
      });

      // Restore original tab
      const originalTrigger = document.querySelector(`button[data-radix-collection-item][value=${currentActiveTab}]`) as HTMLElement;
      if(originalTrigger) originalTrigger.click();

    } catch (error) {
      console.error("PDF oluşturulurken hata:", error);
      toast({
        variant: 'destructive',
        title: 'Hata',
        description: 'PDF raporu oluşturulurken bir sorun oluştu.',
      });
    } finally {
      setIsExporting(false);
    }
  };
  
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
          <p className="text-center text-muted-foreground py-4">Lütfen en az 2 öğrenci ve 1 öğrenme hedefi ekleyin.</p>
        </CardContent>
      </Card>
    );
  }

  const getDiscriminationBadge = (value: number | null) => {
    if (value === null) return <Badge variant="secondary">N/A</Badge>;
    if (value >= 0.40) return <Badge className="bg-blue-600 text-white">Çok İyi</Badge>;
    if (value >= 0.30) return <Badge className="bg-green-600 text-white">İyi</Badge>;
    if (value >= 0.20) return <Badge className="bg-yellow-500 text-black">Düzeltilmeli</Badge>;
    if (value >= 0) return <Badge variant="destructive">Zayıf</Badge>;
    return <Badge variant="destructive">Çok Zayıf</Badge>;
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 font-headline">
            <Calculator className="h-6 w-6" />
            Detaylı Analiz
          </CardTitle>
          <CardDescription>Sınavın ölçme ve değerlendirme metriklerine göre analizi.</CardDescription>
        </div>
        <Button onClick={handleExportPdf} disabled={isExporting} variant="outline" size="sm">
          {isExporting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          PDF olarak İndir
        </Button>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} defaultValue="overview">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
            <TabsTrigger value="student-analysis">Öğrenci Analizi</TabsTrigger>
            <TabsTrigger value="objective-analysis">Hedef Analizi</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6 pt-4" id="analysis-tab-overview">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-primary/10 rounded-lg">
                <p className="text-sm text-muted-foreground">Sınıf Ortalaması</p>
                <p className="text-2xl font-bold">{overallStats.average.toFixed(2)}%</p>
              </div>
              <div className="p-4 bg-primary/10 rounded-lg">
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
                      <Bar dataKey="öğrenciSayısı" fill="hsl(var(--primary))" name="Öğrenci Sayısı" />
                    </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="student-analysis" id="analysis-tab-student-analysis">
             <div className="w-full overflow-x-auto pt-4">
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
                      <TableCell className="text-right font-mono">{percentage.toFixed(2)}%</TableCell>
                       <TableCell className={`text-right font-mono font-semibold ${getScoreColor(zScore || 0, 0)}`}>
                        {zScore !== null ? zScore.toFixed(2) : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        {tScore !== null ? tScore.toFixed(2) : 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="objective-analysis" id="analysis-tab-objective-analysis">
             <div className="w-full overflow-x-auto pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[30%]">Öğrenme Hedefi</TableHead>
                    <TableHead>Ortalama Başarı</TableHead>
                    <TableHead className="text-right">Madde Güçlüğü (Pj)</TableHead>
                    <TableHead className="text-right">Standart Sapma</TableHead>
                    <TableHead className="text-right">Ayırt Edicilik (r-jx)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {objectiveAnalyses.map(({ objective, average, stdDev, difficulty, discrimination }) => (
                    <TableRow key={objective.id}>
                      <TableCell className="font-medium">{objective.name}</TableCell>
                      <TableCell>
                         <div className="flex items-center gap-2">
                           <Progress value={difficulty * 100} indicatorClassName={getProgressColor(difficulty * 100)} className="h-2 w-24" />
                           <span className="text-muted-foreground font-mono">{(difficulty * 100).toFixed(1)}%</span>
                         </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">{difficulty.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-mono">{stdDev.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                              <span className="font-mono">{discrimination !== null ? discrimination.toFixed(2) : 'N/A'}</span>
                              {getDiscriminationBadge(discrimination)}
                          </div>
                      </TableCell>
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
