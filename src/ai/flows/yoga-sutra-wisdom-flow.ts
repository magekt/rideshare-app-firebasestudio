
'use server';
/**
 * @fileOverview Provides AI-driven wisdom based on the Yoga Sutras.
 *
 * - getYogaSutraWisdom - A function to get wisdom based on a user's query.
 * - YogaSutraWisdomInput - The input type for the getYogaSutraWisdom function.
 * - YogaSutraWisdomOutput - The return type for the getYogaSutraWisdom function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const YogaSutraWisdomInputSchema = z.object({
  query: z.string().describe('The user query or reflection related to life, challenges, or seeking guidance.'),
});
export type YogaSutraWisdomInput = z.infer<typeof YogaSutraWisdomInputSchema>;

export const YogaSutraWisdomOutputSchema = z.object({
  wisdom: z.string().describe('The AI-generated wisdom or insight based on the Yoga Sutras, relevant to the user query.'),
});
export type YogaSutraWisdomOutput = z.infer<typeof YogaSutraWisdomOutputSchema>;

export async function getYogaSutraWisdom(input: YogaSutraWisdomInput): Promise<YogaSutraWisdomOutput> {
  return yogaSutraWisdomFlow(input);
}

const yogaSutraWisdomPrompt = ai.definePrompt({
  name: 'yogaSutraWisdomPrompt',
  input: { schema: YogaSutraWisdomInputSchema },
  output: { schema: YogaSutraWisdomOutputSchema },
  prompt: `You are a wise and compassionate guide, deeply versed in Patanjali's Yoga Sutras.
A user has come to you with the following query or reflection: "{{query}}"

Drawing upon the timeless wisdom of the Yoga Sutras, offer a concise, insightful, and actionable piece of wisdom.
Your response should be comforting, clear, and directly applicable to the user's situation if possible, or provide a general sutra-based perspective.
Focus on one or two key sutras or concepts that are most relevant. Keep your response to a few sentences.
`,
});

const yogaSutraWisdomFlow = ai.defineFlow(
  {
    name: 'yogaSutraWisdomFlow',
    inputSchema: YogaSutraWisdomInputSchema,
    outputSchema: YogaSutraWisdomOutputSchema,
  },
  async (input) => {
    const { output } = await yogaSutraWisdomPrompt(input);
    if (!output) {
      // Fallback or error handling if output is null/undefined
      // This should ideally not happen if the prompt and model are working correctly
      // and output schema is met.
      return { wisdom: "I am unable to provide wisdom at this moment. Please try again later." };
    }
    return output;
  }
);
