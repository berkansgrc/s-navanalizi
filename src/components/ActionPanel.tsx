"use client";

import { useState } from 'react';
import type { LearningObjective, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Send, Sparkles } from 'lucide-react';
import { getAIInsights } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

interface ActionPanelProps {
  objectives: LearningObjective[];
  students: Student[];
}

export function ActionPanel({ objectives, students }: ActionPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState('');
  const { toast } = useToast();

  const handleGenerateInsights = async () => {
    setIsLoading(true);
    setInsights('');
    const studentData = JSON.stringify(students.map(s => ({
      name: s.name,
      scores: objectives.map(obj => ({
        objective: obj.name,
        score: s.scores[obj.id] || 0
      }))
    })));
    const learningObjectives = JSON.stringify(objectives.map(o => o.name));

    const result = await getAIInsights({ studentData, learningObjectives });
    if (result.success && result.insights) {
      setInsights(result.insights);
      toast({ title: 'Insights Generated', description: 'AI analysis is complete.' });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
    setIsLoading(false);
  };

  const handleExport = () => {
    const data = { learningObjectives: objectives, students };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = 'kazanim-vizyon-data.json';
    link.click();
    toast({ title: 'Data Exported', description: 'Check your downloads folder.' });
  };

  const handleFormSubmit = async () => {
    // Replace with your actual Formspree endpoint
    const FORMPSREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

    if (FORMPSREE_ENDPOINT.includes('YOUR_FORM_ID')) {
      toast({
        variant: 'destructive',
        title: 'Configuration Needed',
        description: 'Please update the Formspree endpoint in ActionPanel.tsx.',
      });
      return;
    }

    toast({ title: 'Submitting data...' });
    const formData = { learningObjectives: objectives, students };
    try {
      const response = await fetch(FORMPSREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast({ title: 'Success', description: 'Data submitted successfully!' });
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to submit data.' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Sparkles className="h-6 w-6" />
          Actions & Insights
        </CardTitle>
        <CardDescription>Generate insights, export data, or submit results.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleGenerateInsights} disabled={isLoading || objectives.length === 0 || students.length === 0} className="w-full">
          <Sparkles className="mr-2 h-4 w-4" />
          {isLoading ? 'Generating...' : 'Generate AI Insights'}
        </Button>

        {isLoading && (
          <div className="space-y-2 pt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}

        {insights && (
          <div className="p-4 bg-secondary/50 rounded-md border">
            <h4 className="font-semibold mb-2">AI-Powered Insights:</h4>
            <div className="prose prose-sm max-w-none text-foreground">{insights}</div>
          </div>
        )}

        <div className="flex gap-2 pt-4">
          <Button variant="outline" onClick={handleExport} className="w-full">
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
          <Button variant="outline" onClick={handleFormSubmit} className="w-full">
            <Send className="mr-2 h-4 w-4" /> Submit
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
