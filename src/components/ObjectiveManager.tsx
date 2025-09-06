"use client";

import React, { useState } from 'react';
import type { LearningObjective } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { BookMarked, PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ObjectiveManagerProps {
  objectives: LearningObjective[];
  setObjectives: (objectives: LearningObjective[]) => void;
}

export function ObjectiveManager({ objectives, setObjectives }: ObjectiveManagerProps) {
  const [newObjectiveName, setNewObjectiveName] = useState('');
  const [newObjectiveDescription, setNewObjectiveDescription] = useState('');
  const { toast } = useToast();

  const handleAddObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (newObjectiveName.trim() === '') {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Objective name cannot be empty.',
      });
      return;
    }
    const newObjective: LearningObjective = {
      id: `obj-${crypto.randomUUID()}`,
      name: newObjectiveName.trim(),
      description: newObjectiveDescription.trim(),
    };
    setObjectives([...objectives, newObjective]);
    setNewObjectiveName('');
    setNewObjectiveDescription('');
    toast({
      title: 'Success',
      description: `Objective "${newObjective.name}" added.`,
    });
  };

  const handleRemoveObjective = (id: string) => {
    const objectiveToRemove = objectives.find(obj => obj.id === id);
    setObjectives(objectives.filter(obj => obj.id !== id));
    if (objectiveToRemove) {
      toast({
        title: 'Objective Removed',
        description: `"${objectiveToRemove.name}" has been removed.`,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <BookMarked className="h-6 w-6" />
          Learning Objectives
        </CardTitle>
        <CardDescription>Define the learning goals for your assessment.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleAddObjective} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="objective-name">Objective Name</Label>
              <Input
                id="objective-name"
                placeholder="e.g., Solving Linear Equations"
                value={newObjectiveName}
                onChange={e => setNewObjectiveName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="objective-description">Description (Optional)</Label>
              <Input
                id="objective-description"
                placeholder="Briefly describe the objective"
                value={newObjectiveDescription}
                onChange={e => setNewObjectiveDescription(e.target.value)}
              />
            </div>
          </div>
          <Button type="submit" className="w-full sm:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Add Objective
          </Button>
        </form>

        <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Current Objectives</h3>
            {objectives.length > 0 ? (
                <ul className="space-y-2">
                {objectives.map(obj => (
                    <li key={obj.id} className="flex items-center justify-between gap-4 rounded-md border p-3 bg-secondary/50">
                    <div className="flex-1">
                        <p className="font-semibold">{obj.name}</p>
                        <p className="text-sm text-muted-foreground">{obj.description}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveObjective(obj.id)} aria-label={`Remove ${obj.name}`}>
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                    </li>
                ))}
                </ul>
            ) : (
                <p className="text-center text-muted-foreground py-4">No learning objectives defined yet.</p>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
