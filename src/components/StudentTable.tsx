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
      scores: {},
    };
    setStudents([...students, newStudent]);
  };

  const removeStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  const updateStudentName = (id: string, name: string) => {
    setStudents(students.map(s => (s.id === id ? { ...s, name } : s)));
  };

  const updateScore = (studentId: string, objectiveId: string, score: string) => {
    const newScore = parseInt(score, 10);
    setStudents(students.map(s => {
      if (s.id === studentId) {
        const updatedScores = { ...s.scores, [objectiveId]: isNaN(newScore) ? 0 : Math.max(0, Math.min(100, newScore)) };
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
        const objectiveHeaders = headerRow.slice(1);

        const objectiveMap: { [key: string]: string } = {};
        objectiveHeaders.forEach((header, index) => {
            const objective = objectives.find(obj => obj.name === header);
            if (objective) {
                objectiveMap[index + 1] = objective.id;
            }
        });

        const newStudents: Student[] = json.slice(1).map((row, rowIndex) => {
          const studentName = row[0];
          if(!studentName) return null;

          const scores: { [objectiveId: string]: number } = {};
          Object.entries(objectiveMap).forEach(([colIndex, objId]) => {
            const score = row[parseInt(colIndex, 10)];
            scores[objId] = (score !== undefined && score !== null) ? Math.max(0, Math.min(100, Number(score))) : 0;
          });

          return {
            id: `stu-import-${crypto.randomUUID()}`,
            name: studentName,
            scores: scores
          };
        }).filter((s): s is Student => s !== null);
        
        setStudents(prev => [...prev, ...newStudents]);
        toast({ title: 'Başarılı', description: `${newStudents.length} öğrenci başarıyla içe aktarıldı.` });

      } catch (error) {
        console.error("Dosya okunurken hata oluştu:", error);
        toast({ variant: 'destructive', title: 'Hata', description: 'Excel dosyası işlenirken bir hata oluştu. Lütfen dosya formatını kontrol edin.' });
      } finally {
        // Reset file input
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
        <CardDescription>Öğrenci adlarını ve her bir hedef için puanlarını (0-100) girin veya bir Excel dosyasından içe aktarın.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px] min-w-[150px]">Öğrenci Adı</TableHead>
                {objectives.map(obj => (
                  <TableHead key={obj.id} className="text-center min-w-[120px]">{obj.name}</TableHead>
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
                      onChange={e => updateStudentName(student.id, e.target.value)}
                      className="bg-transparent border-none"
                    />
                  </TableCell>
                  {objectives.map(obj => (
                    <TableCell key={obj.id} className="text-center">
                      <Input
                        aria-label={`${student.name} öğrencisinin ${obj.name} hedefi için puanı`}
                        type="number"
                        min="0"
                        max="100"
                        value={student.scores[obj.id] ?? ''}
                        onChange={e => updateScore(student.id, obj.id, e.target.value)}
                        className="w-20 mx-auto text-center"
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
          <p className="text-center text-muted-foreground py-8">Henüz öğrenci eklenmedi. Bir tane eklemek için aşağıya tıklayın.</p>
        )}
      </CardContent>
      <CardFooter className="gap-2">
        <Button onClick={addStudent}>
          <PlusCircle className="mr-2 h-4 w-4" /> Öğrenci Ekle
        </Button>
        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
          <FileUp className="mr-2 h-4 w-4" /> Excel'den İçe Aktar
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
