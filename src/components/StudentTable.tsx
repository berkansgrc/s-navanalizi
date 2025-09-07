"use client";

import React, { useRef } from 'react';
import type { LearningObjective, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileUp, PlusCircle, Trash2, Users } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';

interface StudentTableProps {
  objectives: LearningObjective[];
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
}

export function StudentTable({ objectives, students, setStudents }: StudentTableProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const addStudent = () => {
    const newStudent: Student = {
      id: `stu-${crypto.randomUUID()}`,
      name: `Öğrenci ${students.length + 1}`,
      branch: '',
      scores: {},
    };
    setStudents([...students, newStudent]);
  };

  const removeStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  const updateStudentField = (id: string, field: 'name' | 'branch', value: string) => {
    setStudents(students.map(s => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const updateScore = (studentId: string, objectiveId: string, value: string) => {
    const objective = objectives.find(obj => obj.id === objectiveId);
    if (!objective) return;

    const score = parseInt(value, 10);

    setStudents(students.map(s => {
      if (s.id === studentId) {
        const updatedScores = { ...s.scores, [objectiveId]: isNaN(score) ? 0 : Math.max(0, Math.min(objective.maxScore, score)) };
        return { ...s, scores: updatedScores };
      }
      return s;
    }));
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (json.length < 2) {
            toast({ variant: 'destructive', title: 'Hata', description: 'Excel dosyası en az bir başlık satırı ve bir öğrenci satırı içermelidir.' });
            return;
        }

        const headerRow = json[0];
        const studentNameHeader = headerRow[0];
        const branchHeader = headerRow[1];
        const objectiveHeaders = headerRow.slice(2).map(h => h.split(' (')[0]);

        if (studentNameHeader !== 'Öğrenci Adı' || branchHeader !== 'Şube') {
            toast({ variant: 'destructive', title: 'Hata', description: 'Excel başlıkları eşleşmiyor. İlk sütun "Öğrenci Adı", ikinci sütun "Şube" olmalıdır.' });
            return;
        }


        const objectiveMap: { [key: string]: string } = {};
        objectiveHeaders.forEach((header, index) => {
            const objective = objectives.find(obj => obj.name.trim() === header.trim());
            if (objective) {
                objectiveMap[index + 2] = objective.id;
            } else {
                 toast({ variant: 'destructive', title: 'Uyarı', description: `"${header}" başlıklı sütun, tanımlı bir öğrenme hedefiyle eşleşmiyor ve yoksayılacak.` });
            }
        });

        const newStudents: Student[] = json.slice(1).map((row) => {
          const studentName = row[0];
          const branchName = row[1] || '';
          if(!studentName) return null;

          const scores: { [objectiveId: string]: number } = {};
          Object.entries(objectiveMap).forEach(([colIndex, objId]) => {
            const objective = objectives.find(obj => obj.id === objId);
            const rawScore = row[parseInt(colIndex, 10)];
            let finalScore = 0;
            if (objective && rawScore !== undefined && rawScore !== null) {
                finalScore = Math.max(0, Math.min(objective.maxScore, Number(rawScore)));
            }
            scores[objId] = finalScore;
          });

          return {
            id: `stu-import-${crypto.randomUUID()}`,
            name: studentName,
            branch: branchName,
            scores: scores
          };
        }).filter((s): s is Student => s !== null);
        
        setStudents(prev => [...prev, ...newStudents]);
        toast({ title: 'Başarılı', description: `${newStudents.length} öğrenci başarıyla içe aktarıldı.` });

      } catch (error) {
        console.error("Dosya okunurken hata oluştu:", error);
        toast({ variant: 'destructive', title: 'Hata', description: 'Excel dosyası işlenirken bir hata oluştu. Lütfen dosya formatını kontrol edin.' });
      } finally {
        if(fileInputRef.current) {
            fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Users className="h-6 w-6" />
          Öğrenci Veri Girişi
        </CardTitle>
        <CardDescription>Öğrenci adlarını, şubelerini ve her bir hedef için aldıkları puanı girin veya bir Excel dosyasından içe aktarın.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px] min-w-[150px]">Öğrenci Adı</TableHead>
                <TableHead className="w-[120px] min-w-[100px]">Şube</TableHead>
                {objectives.map(obj => (
                  <TableHead key={obj.id} className="text-center min-w-[150px]">
                    {obj.name}
                    <span className="font-normal text-muted-foreground ml-2">({obj.maxScore} puan)</span>
                  </TableHead>
                ))}
                <TableHead className="w-[50px] text-right">Eylemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map(student => (
                <TableRow key={student.id} className="transition-colors hover:bg-muted/50">
                  <TableCell>
                    <Input
                      aria-label={`${student.name} için öğrenci adı`}
                      value={student.name}
                      onChange={e => updateStudentField(student.id, 'name', e.target.value)}
                      className="bg-transparent border-none"
                    />
                  </TableCell>
                   <TableCell>
                    <Input
                      aria-label={`${student.name} için şube`}
                      value={student.branch || ''}
                      onChange={e => updateStudentField(student.id, 'branch', e.target.value)}
                      className="bg-transparent border-none"
                      placeholder="Şube Girin"
                    />
                  </TableCell>
                  {objectives.map(obj => (
                    <TableCell key={obj.id} className="text-center">
                      <Input
                        aria-label={`${student.name} öğrencisinin ${obj.name} hedefi için aldığı puan`}
                        type="number"
                        min="0"
                        max={obj.maxScore}
                        value={student.scores[obj.id] ?? ''}
                        onChange={e => updateScore(student.id, obj.id, e.target.value)}
                        className="w-24 mx-auto text-center"
                        placeholder="Puan"
                      />
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => removeStudent(student.id)} aria-label={`${student.name} öğrencisini kaldır`}>
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {students.length === 0 && (
          <p className="text-center text-muted-foreground py-8">Henüz öğrenci eklenmedi.</p>
        )}
      </CardContent>
      <CardFooter className="flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <Button onClick={addStudent} className="w-full sm:w-auto">
          <PlusCircle className="mr-2 h-4 w-4" /> Öğrenci Ekle
        </Button>
        <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto">
          <FileUp className="mr-2 h-4 w-4" /> Excel'den Veri Yükle
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileImport}
          className="hidden"
          accept=".xlsx, .xls"
        />
      </CardFooter>
    </Card>
  );
}
