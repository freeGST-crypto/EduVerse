
'use server';
/**
 * @fileOverview An AI flow to generate personalized post recommendations.
 *
 * - recommendPosts - A function that returns a ranked list of post IDs.
 * - RecommendPostsInput - The input type for the recommendPosts function.
 * - RecommendPostsOutput - The return type for the recommendPosts function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const RecommendPostsInputSchema = z.object({
  user: z.object({
    id: z.string(),
    interests: z.array(z.string()).describe("A list of the user's interests, like 'Science', 'History', 'Cricket'."),
    grade: z.number().describe("The user's school grade level."),
  }),
  posts: z.array(z.object({
    id: z.string(),
    content: z.string(),
    subject: z.string(),
    authorId: z.string(),
  })).describe('A list of all available posts to choose from.'),
});
export type RecommendPostsInput = z.infer<typeof RecommendPostsInputSchema>;

const RecommendPostsOutputSchema = z.array(z.string()).describe('An array of post IDs, ranked in order of relevance for the user.');
export type RecommendPostsOutput = z.infer<typeof RecommendPostsOutputSchema>;

export async function recommendPosts(input: RecommendPostsInput): Promise<RecommendPostsOutput> {
  return recommendPostsFlow(input);
}

const recommendPostsPrompt = ai.definePrompt({
  name: 'recommendPostsPrompt',
  input: { schema: RecommendPostsInputSchema },
  output: { schema: RecommendPostsOutputSchema },
  prompt: `You are an expert content recommender for a student social learning platform.
Your goal is to create a personalized "For You" feed.

Analyze the user's profile and the list of available posts.
Return a ranked list of post IDs that would be most interesting and relevant to this specific user.

Prioritize content that:
1.  Matches the user's explicit interests.
2.  Is relevant to their grade level.
3.  Is educational, engaging, and popular (you'll have to infer this from the content).
4.  Is from authors the user does NOT follow (to encourage discovery).

Do not recommend posts authored by the user themselves.

USER PROFILE:
- ID: {{user.id}}
- Interests: {{#each user.interests}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Grade: {{user.grade}}

AVAILABLE POSTS (JSON format):
\`\`\`json
{{{json posts}}}
\`\`\`

Return ONLY a JSON array of post IDs, from most to least recommended.
`,
});

const recommendPostsFlow = ai.defineFlow(
  {
    name: 'recommendPostsFlow',
    inputSchema: RecommendPostsInputSchema,
    outputSchema: RecommendPostsOutputSchema,
  },
  async (input) => {
    // Filter out posts authored by the user before sending to the model
    const postsForRecommendation = input.posts.filter(p => p.authorId !== input.user.id);
    
    if (postsForRecommendation.length === 0) {
        return [];
    }

    const { output } = await recommendPostsPrompt({ ...input, posts: postsForRecommendation });
    
    if (!output) {
      // Fallback to simple interest-based filtering if AI fails
      return postsForRecommendation
        .filter(p => input.user.interests.includes(p.subject))
        .map(p => p.id);
    }
    
    return output;
  }
);
