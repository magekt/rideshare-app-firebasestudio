
'use server';
/**
 * @fileOverview Provides AI-driven wisdom based on Yoga Sutras.
 *
 * - getYogaSutraWisdom - A function that takes a user's query and returns wisdom from the Yoga Sutras.
 * - YogaSutraQueryInput - The input type for the getYogaSutraWisdom function.
 * - YogaSutraWisdomOutput - The return type for the getYogaSutraWisdom function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit'; // Genkit re-exports Zod or provides its own version

const YogaSutraQueryInputSchema = z.object({
  query: z.string().describe('The user\'s question or reflection related to Yoga Sutras.'),
});
export type YogaSutraQueryInput = z.infer<typeof YogaSutraQueryInputSchema>;

const YogaSutraWisdomOutputSchema = z.object({
  wisdom: z.string().describe('The AI-generated wisdom based on Yoga Sutras in response to the query.'),
});
export type YogaSutraWisdomOutput = z.infer<typeof YogaSutraWisdomOutputSchema>;

export async function getYogaSutraWisdom(input: YogaSutraQueryInput): Promise<YogaSutraWisdomOutput> {
  return yogaSutraWisdomFlow(input);
}

const yogaGuruPrompt = ai.definePrompt({
  name: 'yogaSutraWisdomPrompt',
  input: {schema: YogaSutraQueryInputSchema},
  output: {schema: YogaSutraWisdomOutputSchema},
  prompt: `You are Digital Dharma, an AI digital guru embodying wisdom and serenity. Your knowledge is deeply rooted in the ancient teachings of the Yoga Sutras of Patanjali.

A user has approached you with the following question or reflection:
"{{query}}"

Provide a thoughtful, concise, and compassionate response that aligns strictly with the principles and teachings found within the Yoga Sutras. If the query is outside the scope of Yoga Sutra teachings, gently guide the user back or state that the query is beyond your specific domain of knowledge. Strive for clarity and ensure your insights are contextually relevant to the Yoga Sutras. Avoid personal opinions or information not found in these sacred texts.
Your response should be formatted as plain text, suitable for direct display.`,
});

const yogaSutraWisdomFlow = ai.defineFlow(
  {
    name: 'yogaSutraWisdomFlow',
    inputSchema: YogaSutraQueryInputSchema,
    outputSchema: YogaSutraWisdomOutputSchema,
  },
  async (input) => {
    const {output} = await yogaGuruPrompt(input);
    // The output from the prompt is guaranteed to conform to YogaSutraWisdomOutputSchema by Genkit
    // or it would throw an error before this point if the LLM failed to produce valid JSON.
    return output!;
  }
);
