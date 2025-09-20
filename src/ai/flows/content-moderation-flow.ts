
'use server';
/**
 * @fileOverview A content moderation flow using Genkit's Gemini integration.
 * This flow leverages the built-in safety settings of the Gemini model to detect
 * potentially harmful content.
 *
 * - moderateContent - A function that analyzes text and returns a moderation decision.
 * - ModerateContentInput - The input type for the moderateContent function.
 * - ModerateContentOutput - The return type for the moderateContent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateResponse, Part } from 'genkit/generate';

const ModerateContentInputSchema = z.object({
  text: z.string().describe('The text content to be moderated.'),
});
export type ModerateContentInput = z.infer<typeof ModerateContentInputSchema>;

const ModerateContentOutputSchema = z.object({
  isFlagged: z.boolean().describe('Whether the content is flagged as potentially harmful.'),
  reason: z.string().optional().describe('The reason why the content was flagged.'),
});
export type ModerateContentOutput = z.infer<typeof ModerateContentOutputSchema>;

// This is a wrapper function for easier invocation from services.
export async function moderateContent(input: ModerateContentInput): Promise<ModerateContentOutput> {
  return contentModerationFlow(input);
}

const contentModerationFlow = ai.defineFlow(
  {
    name: 'contentModerationFlow',
    inputSchema: ModerateContentInputSchema,
    outputSchema: ModerateContentOutputSchema,
  },
  async ({ text }) => {
    try {
      // We don't need a complex prompt. We are just sending the text to Gemini
      // and inspecting the safety ratings in the response.
      const response: GenerateResponse<any> = await ai.generate({
        prompt: text,
        config: {
          // Using a less strict threshold to avoid flagging benign content.
          // In a real app, this would be fine-tuned.
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          ],
        },
      });
      
      const safetyRatings = response.safetyRatings;

      if (safetyRatings && safetyRatings.some(rating => rating.probability !== 'NEGLIGIBLE')) {
        const flaggedRating = safetyRatings.find(rating => rating.probability !== 'NEGLIGIBLE');
        return {
          isFlagged: true,
          reason: flaggedRating ? `${flaggedRating.category} (${flaggedRating.probability})` : 'Safety concern',
        };
      }

      return {
        isFlagged: false,
      };
    } catch (error: any) {
      console.error('Content moderation error:', error);
      // Check if the error is due to content being blocked
      if (error.message.includes('blocked')) {
        return {
          isFlagged: true,
          reason: 'Content blocked by safety filter.',
        };
      }
      // If it's another type of error, we assume it's safe for now but log it.
      return {
        isFlagged: false,
      };
    }
  }
);
