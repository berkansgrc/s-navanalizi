"use server";

import { generatePerformanceInsights, type GeneratePerformanceInsightsInput } from '@/ai/flows/generate-performance-insights';

export async function getAIInsights(input: GeneratePerformanceInsightsInput) {
  try {
    const result = await generatePerformanceInsights(input);
    return { success: true, insights: result.insights };
  } catch (error) {
    console.error('Performans içgörüleri oluşturulurken hata oluştu:', error);
    return { success: false, error: 'İçgörüler oluşturulamadı. Lütfen tekrar deneyin.' };
  }
}
