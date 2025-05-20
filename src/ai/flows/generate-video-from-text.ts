// Use server directive to ensure that this code runs on the server.
'use server';

/**
 * @fileOverview Generates video content of the digital guru speaking and teaching based on the AI's text output.
 *
 * - generateVideo - A function that handles the video generation process.
 * - GenerateVideoInput - The input type for the generateVideo function.
 * - GenerateVideoOutput - The return type for the generateVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVideoInputSchema = z.object({
  text: z.string().describe('The text content to be converted into a video of the digital guru speaking.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
  videoDataUri: z.string().describe('The video of the digital guru, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;

export async function generateVideo(input: GenerateVideoInput): Promise<GenerateVideoOutput> {
  return generateVideoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateVideoPrompt',
  input: {schema: GenerateVideoInputSchema},
  output: {schema: GenerateVideoOutputSchema},
  prompt: `Generate a video of the digital guru speaking and teaching the following content:

{{{text}}}

Output the video as a data URI with Base64 encoding.
`,
});

const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateVideoFlow',
    inputSchema: GenerateVideoInputSchema,
    outputSchema: GenerateVideoOutputSchema,
  },
  async input => {
    // Gemini 2.0 Flash is required for image generation, so call that directly in the flow.
    // Images are returned as data URIs.  Pass the text input as a prompt to generate the video.
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-exp',
      prompt: [
        {text: 'Generate a video of a digital guru speaking this text: '},
        {text: input.text},
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'], // MUST provide both TEXT and IMAGE, IMAGE only won't work
      },
    });

    return {
      videoDataUri: media.url,
    };
  }
);

