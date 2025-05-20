// 'use server'
'use server';

/**
 * @fileOverview This file defines a Genkit flow for AI-driven dialogue based on the Yoga Sutras.
 *
 * - aiDrivenDialogue - A function to initiate a dialogue and receive advice based on the Yoga Sutras.
 * - AiDrivenDialogueInput - The input type for the aiDrivenDialogue function, accepting user queries.
 * - AiDrivenDialogueOutput - The output type for the aiDrivenDialogue function, providing AI-generated advice.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiDrivenDialogueInputSchema = z.object({
  query: z.string().describe('The user query or question for the digital guru.'),
});
export type AiDrivenDialogueInput = z.infer<typeof AiDrivenDialogueInputSchema>;

const AiDrivenDialogueOutputSchema = z.object({
  advice: z.string().describe('The AI-generated advice based on the Yoga Sutras.'),
});
export type AiDrivenDialogueOutput = z.infer<typeof AiDrivenDialogueOutputSchema>;

export async function aiDrivenDialogue(input: AiDrivenDialogueInput): Promise<AiDrivenDialogueOutput> {
  return aiDrivenDialogueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiDrivenDialoguePrompt',
  input: {schema: AiDrivenDialogueInputSchema},
  output: {schema: AiDrivenDialogueOutputSchema},
  prompt: `You are a digital guru providing advice based on the Yoga Sutras.

  User Query: {{{query}}}

  Provide insightful and contextually relevant guidance aligned with the teachings of the Yoga Sutras. Cross-check your answers to ensure accuracy and relevance.
  Response:
  `,
});

const aiDrivenDialogueFlow = ai.defineFlow(
  {
    name: 'aiDrivenDialogueFlow',
    inputSchema: AiDrivenDialogueInputSchema,
    outputSchema: AiDrivenDialogueOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
