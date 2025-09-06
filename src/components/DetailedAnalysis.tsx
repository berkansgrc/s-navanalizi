"use client";

import React, { useMemo, useRef, useState, useEffect } from 'react';
import type { LearningObjective, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calculator, Download, Filter, Loader2, HelpCircle, UserCheck, UserX } from 'lucide-react';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';
import {
  Tooltip as UiTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from './ui/separator';

const MASTERY_THRESHOLD = 70;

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

export function DetailedAnalysis({ objectives, students: allStudents }: DetailedAnalysisProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isExporting, setIsExporting] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState('all');
  const { toast } = useToast();
  
  const [selectedObjective, setSelectedObjective] = useState<ObjectiveStats | null>(null);

  useEffect(() => {
    const availableBranches = [...new Set(allStudents.map(s => s.branch).filter(Boolean))];
    if (selectedBranch !== 'all' && !availableBranches.includes(selectedBranch)) {
      setSelectedBranch('all');
    }
  }, [allStudents, selectedBranch]);

  const students = useMemo(() => {
    if (selectedBranch === 'all') {
      return allStudents;
    }
    return allStudents.filter(s => s.branch === selectedBranch);
  }, [allStudents, selectedBranch]);


  const analysis = useMemo(() => {
    if (students.length < 2 || objectives.length === 0) { 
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

    studentAnalyses.sort((a, b) => b.percentage - a.percentage);
    
    const totalScores = studentAnalyses.map(s => s.totalScore);
    const totalPercentages = studentAnalyses.map(s => s.percentage);
    
    const overallAveragePercentage = totalPercentages.reduce((sum, score) => sum + score, 0) / students.length;
    const overallStdDevPercentage = calculateStdDev(totalPercentages, overallAveragePercentage);
    const highestScore = Math.max(...totalScores);
    const lowestScore = Math.min(...totalScores);
    const objectiveCount = objectives.length;

    studentAnalyses.forEach(analysis => {
      if (overallStdDevPercentage > 0) {
        analysis.zScore = (analysis.percentage - overallAveragePercentage) / overallStdDevPercentage;
        analysis.tScore = 10 * analysis.zScore + 50;
      }
    });
    
    const groupSize = Math.max(1, Math.floor(students.length * 0.27)); 
    const upperGroupAnalyses = studentAnalyses.slice(0, groupSize);
    const lowerGroupAnalyses = studentAnalyses.slice(-groupSize);

    const objectiveAnalyses: ObjectiveStats[] = objectives.map(obj => {
      const scores = students.map(s => (s.scores[obj.id] || 0));
      const average = scores.reduce((a, b) => a + b, 0) / students.length;
      const stdDev = calculateStdDev(scores, average);
      const difficulty = obj.maxScore > 0 ? average / obj.maxScore : 0;
      
      let discrimination: number | null = null;
      if (upperGroupAnalyses.length > 0 && lowerGroupAnalyses.length > 0 && upperGroupAnalyses.length + lowerGroupAnalyses.length <= students.length && obj.maxScore > 0) {
        const upperGroupScores = upperGroupAnalyses.map(sa => sa.student.scores[obj.id] || 0);
        const lowerGroupScores = lowerGroupAnalyses.map(sa => sa.student.scores[obj.id] || 0);
        const upperGroupAverage = upperGroupScores.reduce((a, b) => a + b, 0) / upperGroupScores.length;
        const lowerGroupAverage = lowerGroupScores.reduce((a, b) => a + b, 0) / lowerGroupScores.length;
        discrimination = (upperGroupAverage - lowerGroupAverage) / obj.maxScore;
      }

      return { objective: obj, average, stdDev, difficulty, discrimination };
    });

    const averageDifficulty = objectiveAnalyses.reduce((sum, obj) => sum + obj.difficulty, 0) / objectiveCount;

    // KR-20 Calculation
    let kr20 = null;
    if (objectiveCount > 1) {
        const totalScoresVariance = Math.pow(calculateStdDev(totalScores, totalScores.reduce((a,b) => a+b, 0) / totalScores.length), 2);
        if (totalScoresVariance > 0) {
            const sumOfItemVariances = objectiveAnalyses.reduce((sum, obj) => {
                const p = obj.difficulty;
                const q = 1 - p;
                return sum + (p * q);
            }, 0);
            kr20 = (objectiveCount / (objectiveCount - 1)) * (1 - (sumOfItemVariances / totalScoresVariance));
        }
    }
    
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
      overallStats: { 
        average: overallAveragePercentage, 
        stdDev: overallStdDevPercentage, 
        totalMaxScore,
        highestScore,
        lowestScore,
        objectiveCount,
        averageDifficulty,
        kr20,
      },
      studentAnalyses,
      objectiveAnalyses,
      scoreDistribution,
    };

  }, [students, objectives]);

  const objectiveStudentPerformance = useMemo(() => {
    if (!selectedObjective) return { successful: [], unsuccessful: [] };

    const objective = selectedObjective.objective;
    const successful: {student: Student, score: number, percentage: number}[] = [];
    const unsuccessful: {student: Student, score: number, percentage: number}[] = [];
    
    students.forEach(student => {
        const score = student.scores[objective.id] || 0;
        const percentage = objective.maxScore > 0 ? (score / objective.maxScore) * 100 : 0;
        const data = { student, score, percentage };
        if (percentage >= MASTERY_THRESHOLD) {
            successful.push(data);
        } else {
            unsuccessful.push(data);
        }
    });

    return { successful, unsuccessful };

  }, [selectedObjective, students]);

  const { overallStats, studentAnalyses, objectiveAnalyses, scoreDistribution } = analysis;
  const availableBranches = [...new Set(allStudents.map(s => s.branch).filter(Boolean))] as string[];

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
    const originalActiveTab = activeTab;

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const tabs = ['overview', 'student-analysis', 'objective-analysis'];
      
      const pdfTitle = selectedBranch === 'all' 
        ? 'Detaylı Analiz Raporu (Tüm Sınıflar)'
        : `Detaylı Analiz Raporu (${selectedBranch} Şubesi)`;

      pdf.text(pdfTitle, 10, 15);
      
      for (let i = 0; i < tabs.length; i++) {
        const tabId = tabs[i];
        
        setActiveTab(tabId);
        await new Promise(resolve => setTimeout(resolve, 300));
        const input = document.getElementById(`analysis-tab-${tabId}`);

        if (input) {
          const canvas = await html2canvas(input, {
              scale: 1.5,
              useCORS: true,
          });
          const imgData = canvas.toDataURL('image/jpeg', 0.8); 
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = pdf.internal.pageSize.getHeight();
          const imgWidth = canvas.width;
          const imgHeight = canvas.height;
          const ratio = imgWidth / imgHeight;
          let newImgWidth = pdfWidth - 20; // with margin
          let newImgHeight = newImgWidth / ratio;
          
          if (newImgHeight > pdfHeight - (i === 0 ? 30 : 20)) {
             newImgHeight = pdfHeight - (i === 0 ? 30 : 20);
             newImgWidth = newImgHeight * ratio;
          }

          if (i > 0) {
            pdf.addPage();
          }
          pdf.addImage(imgData, 'JPEG', 10, i === 0 ? 25 : 10, newImgWidth, newImgHeight);
        }
      }

      pdf.save(`analiz-raporu-${selectedBranch}.pdf`);
      toast({
        title: 'Başarılı',
        description: 'Analiz raporu PDF olarak indirildi.',
      });

    } catch (error) {
      console.error("PDF oluşturulurken hata:", error);
      toast({
        variant: 'destructive',
        title: 'Hata',
        description: 'PDF raporu oluşturulurken bir sorun oluştu.',
      });
    } finally {
      setActiveTab(originalActiveTab);
      setIsExporting(false);
    }
  };
  
  if (allStudents.length === 0 || objectives.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <Calculator className="h-6 w-6" />
            Detaylı Analiz
          </CardTitle>
          <CardDescription>Analiz için veri bulunmamaktadır.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-4">Lütfen öğrenme hedefleri ve öğrenci verilerini ekleyin.</p>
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
  
  const StatCard = ({ title, value, tooltip, valueColor }: { title: string; value: string; tooltip?: string, valueColor?: string }) => (
    <div className="p-4 bg-secondary/50 rounded-lg flex flex-col justify-between">
      <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{title}</p>
          {tooltip && (
            <TooltipProvider>
                <UiTooltip>
                    <TooltipTrigger>
                        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{tooltip}</p>
                    </TooltipContent>
                </UiTooltip>
            </TooltipProvider>
          )}
      </div>
      <p className={`text-2xl font-bold text-right ${valueColor}`}>{value}</p>
    </div>
  );

  return (
    <Dialog>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                  <CardTitle className="flex items-center gap-2 font-headline">
                  <Calculator className="h-6 w-6" />
                  Detaylı Analiz
                  </CardTitle>
                  <CardDescription>Sınavın ölçme ve değerlendirme metriklerine göre analizi.</CardDescription>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                   <Select value={selectedBranch} onValueChange={setSelectedBranch} disabled={availableBranches.length === 0}>
                      <SelectTrigger className="w-full sm:w-[180px]">
                          <div className="flex items-center gap-2">
                           <Filter className="h-4 w-4 text-muted-foreground" />
                           <SelectValue placeholder="Şube Filtrele" />
                          </div>
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="all">Tüm Sınıflar</SelectItem>
                          {availableBranches.map(branch => (
                              <SelectItem key={branch} value={branch}>{branch}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
                  <Button onClick={handleExportPdf} disabled={isExporting} variant="outline" size="sm">
                  {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                  PDF
                  </Button>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          {!overallStats ? (
              <p className="text-center text-muted-foreground py-8">
                Bu şubede analiz için yeterli veri bulunmamaktadır (en az 2 öğrenci gereklidir).
              </p>
          ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} defaultValue="overview">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
              <TabsTrigger value="student-analysis">Öğrenci Analizi</TabsTrigger>
              <TabsTrigger value="objective-analysis">Hedef Analizi</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview">
              <div id="analysis-tab-overview" className="space-y-6 pt-6 bg-background p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <StatCard title="Sınıf Ortalaması" value={`${overallStats.average.toFixed(2)}%`} tooltip="Tüm öğrencilerin başarı yüzdelerinin ortalaması." />
                      <StatCard title="Standart Sapma" value={overallStats.stdDev.toFixed(2)} tooltip="Puanların ortalamadan ne kadar saptığını gösterir. Düşük olması sınıfın homojen olduğunu gösterir." />
                      <StatCard title="Test Güvenirliği (KR-20)" value={overallStats.kr20 !== null ? overallStats.kr20.toFixed(2) : 'N/A'} tooltip="Testin iç tutarlılığını ölçer. 0.70 ve üzeri genellikle iyi kabul edilir." />
                      <StatCard title="Ortalama Güçlük" value={overallStats.averageDifficulty.toFixed(2)} tooltip="Testin genel zorluk seviyesi. 0.50 civarı orta zorlukta bir test olduğunu gösterir." />
                      <StatCard title="Öğrenci Sayısı" value={students.length.toString()} />
                      <StatCard title="Madde Sayısı" value={overallStats.objectiveCount.toString()} />
                      <StatCard title="En Yüksek Puan" value={`${overallStats.highestScore} / ${overallStats.totalMaxScore}`} valueColor="text-green-600" />
                      <StatCard title="En Düşük Puan" value={`${overallStats.lowestScore} / ${overallStats.totalMaxScore}`} valueColor="text-red-600" />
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
              </div>
            </TabsContent>

            <TabsContent value="student-analysis">
               <div id="analysis-tab-student-analysis" className="w-full overflow-x-auto pt-4 bg-background p-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Öğrenci</TableHead>
                      <TableHead>Şube</TableHead>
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
                        <TableCell>{student.branch || '-'}</TableCell>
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
            
            <TabsContent value="objective-analysis">
               <div id="analysis-tab-objective-analysis" className="w-full overflow-x-auto pt-4 bg-background p-4">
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
                    {objectiveAnalyses.map((objectiveAnalysis) => (
                      <DialogTrigger key={objectiveAnalysis.objective.id} asChild>
                        <TableRow className="cursor-pointer" onClick={() => setSelectedObjective(objectiveAnalysis)}>
                          <TableCell className="font-medium">{objectiveAnalysis.objective.name}</TableCell>
                          <TableCell>
                             <div className="flex items-center gap-2">
                               <Progress value={objectiveAnalysis.difficulty * 100} indicatorClassName={getProgressColor(objectiveAnalysis.difficulty * 100)} className="h-2 w-24" />
                               <span className="text-muted-foreground font-mono">{(objectiveAnalysis.difficulty * 100).toFixed(1)}%</span>
                             </div>
                          </TableCell>
                          <TableCell className="text-right font-mono">{objectiveAnalysis.difficulty.toFixed(2)}</TableCell>
                          <TableCell className="text-right font-mono">{objectiveAnalysis.stdDev.toFixed(2)}</TableCell>
                          <TableCell className="text-right font-mono">
                            <div className="flex items-center justify-end gap-2">
                              <span>
                                {objectiveAnalysis.discrimination !== null ? objectiveAnalysis.discrimination.toFixed(2) : 'N/A'}
                              </span>
                              {getDiscriminationBadge(objectiveAnalysis.discrimination)}
                            </div>
                          </TableCell>
                        </TableRow>
                      </DialogTrigger>
                    ))}
                  </TableBody>
                </Table>
                <p className="text-xs text-muted-foreground mt-2 text-center">Öğrencilerin hedefe göre başarı durumunu görmek için bir satıra tıklayın.</p>
              </div>
            </TabsContent>
          </Tabs>
          )}
        </CardContent>
      </Card>
       {selectedObjective && (
        <DialogContent className="max-w-xl">
            <DialogHeader>
                <DialogTitle>{selectedObjective.objective.name}</DialogTitle>
                <DialogDescription>
                    {selectedObjective.objective.description || 'Bu hedefe özel bir açıklama bulunmamaktadır.'}
                    <br />
                    Uzmanlık eşiği: %{MASTERY_THRESHOLD}
                </DialogDescription>
            </DialogHeader>
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 max-h-[60vh] overflow-y-auto p-2">
                <div>
                    <h3 className="flex items-center gap-2 font-semibold mb-3">
                        <UserCheck className="h-5 w-5 text-green-600"/>
                        Başarılı Öğrenciler ({objectiveStudentPerformance.successful.length})
                    </h3>
                    <ul className="space-y-2">
                        {objectiveStudentPerformance.successful.length > 0 ? (
                            objectiveStudentPerformance.successful.map(({student, score, percentage}) => (
                                <li key={student.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-secondary/50">
                                    <span>{student.name} ({student.branch})</span>
                                    <span className="font-mono font-semibold">{score}/{selectedObjective.objective.maxScore} (%{percentage.toFixed(0)})</span>
                                </li>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">Bu hedefte başarılı öğrenci bulunmamaktadır.</p>
                        )}
                    </ul>
                </div>
                <div>
                    <h3 className="flex items-center gap-2 font-semibold mb-3">
                        <UserX className="h-5 w-5 text-red-600"/>
                        Başarısız Öğrenciler ({objectiveStudentPerformance.unsuccessful.length})
                    </h3>
                    <ul className="space-y-2">
                        {objectiveStudentPerformance.unsuccessful.length > 0 ? (
                            objectiveStudentPerformance.unsuccessful.map(({student, score, percentage}) => (
                                <li key={student.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-secondary/50">
                                    <span>{student.name} ({student.branch})</span>
                                    <span className="font-mono font-semibold">{score}/{selectedObjective.objective.maxScore} (%{percentage.toFixed(0)})</span>
                                </li>
                            ))
                        ) : (
                             <p className="text-sm text-muted-foreground text-center py-4">Tüm öğrenciler bu hedefte başarılı.</p>
                        )}
                    </ul>
                </div>
            </div>
        </DialogContent>
       )}
    </Dialog>
  );
}
