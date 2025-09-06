"use client";

import type { LearningObjective, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2, Users } from 'lucide-react';

interface StudentTableProps {
  objectives: LearningObjective[];
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
}

export function StudentTable({ objectives, students, setStudents }: StudentTableProps) {
  const addStudent = () => {
    const newStudent: Student = {
      id: `stu-${crypto.randomUUID()}`,
      name: `Student ${students.length + 1}`,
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Users className="h-6 w-6" />
          Student Data Entry
        </CardTitle>
        <CardDescription>Enter student names and their scores for each objective (0-100).</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px] min-w-[150px]">Student Name</TableHead>
                {objectives.map(obj => (
                  <TableHead key={obj.id} className="text-center min-w-[120px]">{obj.name}</TableHead>
                ))}
                <TableHead className="w-[50px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map(student => (
                <TableRow key={student.id} className="transition-colors hover:bg-muted/50">
                  <TableCell>
                    <Input
                      aria-label={`Student name for ${student.name}`}
                      value={student.name}
                      onChange={e => updateStudentName(student.id, e.target.value)}
                      className="bg-transparent border-none"
                    />
                  </TableCell>
                  {objectives.map(obj => (
                    <TableCell key={obj.id} className="text-center">
                      <Input
                        aria-label={`Score for ${student.name} on ${obj.name}`}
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
                    <Button variant="ghost" size="icon" onClick={() => removeStudent(student.id)} aria-label={`Remove ${student.name}`}>
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {students.length === 0 && (
          <p className="text-center text-muted-foreground py-8">No students added yet. Click below to add one.</p>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={addStudent}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Student
        </Button>
      </CardFooter>
    </Card>
  );
}
