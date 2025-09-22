
'use server';
/**
 * @fileOverview An AI flow to generate personalized friend recommendations.
 *
 * - recommendFriends - A function that returns a ranked list of users to follow.
 * - RecommendFriendsInput - The input type for the function.
 * - RecommendFriendsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  sudoName: z.string(),
  avatar: z.string(),
  school: z.string().optional(),
  class: z.string().optional(),
  area: z.string().optional(),
  subjects: z.array(z.string()).optional(),
  sports: z.array(z.string()).optional(),
});

const RecommendFriendsInputSchema = z.object({
  currentUser: UserSchema.describe("The user for whom we are recommending friends."),
  candidateUsers: z.array(UserSchema).describe("A list of potential users to recommend."),
});
export type RecommendFriendsInput = z.infer<typeof RecommendFriendsInputSchema>;

const RecommendedFriendSchema = z.object({
  user: UserSchema,
  reason: z.string().describe("A short, friendly reason for the recommendation (e.g., 'Also in your class' or 'Also interested in Cricket').")
});

const RecommendFriendsOutputSchema = z.array(RecommendedFriendSchema).describe("An array of recommended friends, ranked from most to least relevant.");
export type RecommendFriendsOutput = z.infer<typeof RecommendFriendsOutputSchema>;


export async function recommendFriends(input: RecommendFriendsInput): Promise<RecommendFriendsOutput> {
  return recommendFriendsFlow(input);
}

const recommendFriendsPrompt = ai.definePrompt({
  name: 'recommendFriendsPrompt',
  input: { schema: RecommendFriendsInputSchema },
  output: { schema: RecommendFriendsOutputSchema },
  prompt: `You are an expert social network analyst for a student learning platform called EduVerse.
Your goal is to suggest relevant friends to a user.

Analyze the current user's profile and the list of candidate users.
Return a ranked list of up to 5 users that would be the most relevant to this user.

Prioritize recommendations based on the following, in order:
1. Users in the same school AND class.
2. Users from the same area AND school.
3. Users who share multiple niche interests (subjects or sports).
4. Users from the same area but a different school.
5. Users in the same school but a different class.

For each recommendation, provide a brief, friendly reason. For example: "In your class", "Lives in your area and goes to your school", "Also interested in Physics & Computer Science".

Do not recommend users who are already being followed by the current user.

CURRENT USER:
- ID: {{currentUser.id}}
- School: {{currentUser.school}}
- Class: {{currentUser.class}}
- Area: {{currentUser.area}}
- Interests: {{#if currentUser.subjects}}{{#each currentUser.subjects}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{/if}}{{#if currentUser.sports}}{{#if currentUser.subjects}}, {{/if}}{{#each currentUser.sports}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{/if}}

CANDIDATE USERS (JSON format):
\`\`\`json
{{{json candidateUsers}}}
\`\`\`

Return ONLY a JSON array of recommended friends with their reason.
`,
});

const recommendFriendsFlow = ai.defineFlow(
  {
    name: 'recommendFriendsFlow',
    inputSchema: RecommendFriendsInputSchema,
    outputSchema: RecommendFriendsOutputSchema,
  },
  async (input) => {
    if (input.candidateUsers.length === 0) {
      return [];
    }
    
    try {
      const { output } = await recommendFriendsPrompt(input);
      
      if (!output) {
        // A simple fallback in case the AI model fails to return a valid output.
        return input.candidateUsers
          .filter(u => u.school === input.currentUser.school)
          .slice(0, 3)
          .map(u => ({ user: u, reason: 'Goes to your school' }));
      }
      
      return output;
    } catch (error) {
        console.error("AI recommendation failed, using fallback.", error);
        // Fallback logic in case of any error (e.g., rate limiting)
        return input.candidateUsers
          .filter(u => u.school === input.currentUser.school)
          .slice(0, 3)
          .map(u => ({ user: u, reason: 'Goes to your school' }));
    }
  }
);
