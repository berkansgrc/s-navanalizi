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
  prompt: `Sen, öğrenci performans verilerini analiz etme konusunda uzmanlaşmış bir yapay zeka asistanısın.

  Öğrenci verilerini ve öğrenme hedeflerini alacaksın. Verileri analiz et ve öğrencilerin ek desteğe ihtiyaç duyduğu alanları vurgulayan özel içgörüler sağla. Öğretmenlerin, öğrencilerin öğrenme hedeflerini anlamalarını iyileştirmek için eyleme geçirilebilir öneriler sunmaya odaklan. Çıktı Türkçe olmalı.

  Öğrenci Verileri: {{{studentData}}}
  Öğrenme Hedefleri: {{{learningObjectives}}}
  \n  Bu verilere dayanarak, ayrıntılı bir performans analizi ve özel içgörüler sağla:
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
