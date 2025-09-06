"use server";

import { generatePerformanceInsights, type GeneratePerformanceInsightsInput } from '@/ai/flows/generate-performance-insights';

export async function getAIInsights(input: GeneratePerformanceInsightsInput) {
  try {
    const result = await generatePerformanceInsights(input);
    return { success: true, insights: result.insights };
  } catch (error) {
    console.error('Error generating performance insights:', error);
    return { success: false, error: 'Failed to generate insights. Please try again.' };
  }
}
