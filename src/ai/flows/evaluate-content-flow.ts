
'use server';
/**
 * @fileOverview An AI flow to evaluate the quality of user-generated content.
 *
 * - evaluateContent - A function that returns a quality score for a piece of text.
 * - EvaluateContentInput - The input type for the function.
 * - EvaluateContentOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const EvaluateContentInputSchema = z.object({
  text: z.string().describe('The text content to be evaluated (e.g., a post or a comment).'),
});
export type EvaluateContentInput = z.infer<typeof EvaluateContentInputSchema>;

const EvaluateContentOutputSchema = z.object({
  qualityScore: z.number().min(0).max(1).describe('A score from 0.0 to 1.0 representing the quality of the content. 0.0 is very low quality, 1.0 is very high quality.'),
  justification: z.string().describe('A brief justification for the assigned score.'),
});
export type EvaluateContentOutput = z.infer<typeof EvaluateContentOutputSchema>;

export async function evaluateContent(input: EvaluateContentInput): Promise<EvaluateContentOutput> {
  return evaluateContentFlow(input);
}

const evaluateContentPrompt = ai.definePrompt({
  name: 'evaluateContentPrompt',
  input: { schema: EvaluateContentInputSchema },
  output: { schema: EvaluateContentOutputSchema },
  prompt: `You are an expert content analyst for an educational platform. Your task is to evaluate the quality of a user's post or comment.

Based on the text provided, assign a "quality score" from 0.0 (low quality, e.g., "hi", "lol", spam) to 1.0 (high quality, e.g., a well-articulated question, a detailed and helpful answer, a creative story).

Consider factors like:
- **Relevance and Substance:** Is it a meaningful contribution?
- **Clarity and Articulation:** Is it well-written and easy to understand?
- **Effort and Thoughtfulness:** Does it seem like the user put thought into it?
- **Positive Intent:** Is it helpful, creative, or constructive?

Return a qualityScore and a brief justification.

Content to evaluate:
"{{text}}"
`,
});

const evaluateContentFlow = ai.defineFlow(
  {
    name: 'evaluateContentFlow',
    inputSchema: EvaluateContentInputSchema,
    outputSchema: EvaluateContentOutputSchema,
  },
  async (input) => {
    // For very short text, we can assume low quality without calling the AI
    if (input.text.trim().length < 10) {
      return {
        qualityScore: 0.0,
        justification: 'Content is too short to be considered high quality.',
      };
    }

    const { output } = await evaluateContentPrompt(input);
    
    if (!output) {
      // Fallback if AI fails
      return { qualityScore: 0.1, justification: 'Could not determine quality.' };
    }
    
    return output;
  }
);
