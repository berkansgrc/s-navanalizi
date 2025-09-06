'use server';

/**
 * @fileOverview A flow that generates tailored insights based on student performance data.
 *
 * - generatePerformanceInsights - A function that generates insights based on student performance.
 * - GeneratePerformanceInsightsInput - The input type for the generatePerformanceInsights function.
 * - GeneratePerformanceInsightsOutput - The return type for the generatePerformanceInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePerformanceInsightsInputSchema = z.object({
  studentData: z.string().describe('JSON string containing student names and scores per learning objective.'),
  learningObjectives: z.string().describe('JSON string containing a list of learning objectives.'),
});

export type GeneratePerformanceInsightsInput = z.infer<typeof GeneratePerformanceInsightsInputSchema>;

const GeneratePerformanceInsightsOutputSchema = z.object({
  insights: z.string().describe('Tailored insights based on student performance data.'),
});

export type GeneratePerformanceInsightsOutput = z.infer<typeof GeneratePerformanceInsightsOutputSchema>;

export async function generatePerformanceInsights(input: GeneratePerformanceInsightsInput): Promise<GeneratePerformanceInsightsOutput> {
  return generatePerformanceInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePerformanceInsightsPrompt',
  input: {schema: GeneratePerformanceInsightsInputSchema},
  output: {schema: GeneratePerformanceInsightsOutputSchema},
  prompt: `You are an AI assistant specialized in analyzing student performance data.

  You will receive student data and learning objectives. Analyze the data and provide tailored insights,
  highlighting areas where students need additional support. Focus on providing actionable recommendations
  for teachers to improve student understanding of the learning objectives.

  Student Data: {{{studentData}}}
  Learning Objectives: {{{learningObjectives}}}
  \n  Based on this data, provide a detailed performance analysis and tailored insights:
  `,
});

const generatePerformanceInsightsFlow = ai.defineFlow(
  {
    name: 'generatePerformanceInsightsFlow',
    inputSchema: GeneratePerformanceInsightsInputSchema,
    outputSchema: GeneratePerformanceInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
