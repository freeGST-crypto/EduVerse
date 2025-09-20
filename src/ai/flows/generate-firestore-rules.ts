'use server';

/**
 * @fileOverview A Genkit flow to generate Firestore rules based on a data schema and access requirements.
 *
 * - generateFirestoreRules - A function that generates Firestore rules.
 * - GenerateFirestoreRulesInput - The input type for the generateFirestoreRules function.
 * - GenerateFirestoreRulesOutput - The return type for the generateFirestoreRules function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFirestoreRulesInputSchema = z.object({
  userModelSchema: z
    .string()
    .describe('The schema for the user model, including fields like userId, name, email, age, gender, etc.'),
  parentalControlRequirements:
    z.string().describe('The access requirements for parental control, such as only parents can view/manage child data.'),
  pointDataRequirements:
    z.string().describe('The access requirements for point data, such as no user can modify others point data.'),
  communityModulesSchema: z.string().describe('The schema for community modules like Posts, Stories, Study Rooms, and Chat.'),
  gamificationSchema: z.string().describe('The schema for gamification modules like Leaderboards, Games, and Quizzes.'),
  skillShowcaseSchema: z.string().describe('The schema for the Skill Showcase (Talent Hub) module.'),
  redemptionSchema: z.string().describe('The schema for the points Redemption System (Rewards).'),
  moderationSchema: z.string().describe('The schema for content moderation.'),
});
export type GenerateFirestoreRulesInput = z.infer<typeof GenerateFirestoreRulesInputSchema>;

const GenerateFirestoreRulesOutputSchema = z.object({
  firestoreRules: z.string().describe('The generated Firestore rules.'),
});
export type GenerateFirestoreRulesOutput = z.infer<typeof GenerateFirestoreRulesOutputSchema>;

export async function generateFirestoreRules(input: GenerateFirestoreRulesInput): Promise<GenerateFirestoreRulesOutput> {
  return generateFirestoreRulesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFirestoreRulesPrompt',
  input: {schema: GenerateFirestoreRulesInputSchema},
  output: {schema: GenerateFirestoreRulesOutputSchema},
  prompt: `You are an expert in Firebase security rules.
  Based on the provided user model schema and access requirements, generate comprehensive Firestore rules for the entire database.

  User Model Schema:
  {{{userModelSchema}}}

  Parental Control Requirements:
  {{{parentalControlRequirements}}}

  Point Data Requirements:
  {{{pointDataRequirements}}}

  Community Modules Schema and Requirements:
  {{{communityModulesSchema}}}
  
  Gamification Schema:
  {{{gamificationSchema}}}

  Skill Showcase Schema:
  {{{skillShowcaseSchema}}}

  Redemption System Schema:
  {{{redemptionSchema}}}

  Moderation Schema:
  {{{moderationSchema}}}

  Generate a complete ruleset for Firestore. Ensure you cover all specified collections.
  - For posts, comments, and talents, only authors can edit or delete. Anyone can read.
  - For chatThreads, only participants can read or write.
  - For stories, documents should have a time-to-live (TTL) policy. Note in a comment that TTL needs to be configured in the Google Cloud console as it can't be enforced by security rules alone.
  - Users should be able to join study rooms.
  - The leaderboards collection should be publicly readable but only updatable by a trusted server process (no direct client writes).
  - The games and rewards collections should be readable by all authenticated users, but not writable.
  - For the redemption process, ensure a user can only redeem points for themselves and that this action is handled by a trusted server function.
  - Admins (a role you can define, maybe via a custom claim) should be the only ones who can write to the moderationQueue. Anyone can read their own flagged content status.

  Firestore Rules:
`,
});

const generateFirestoreRulesFlow = ai.defineFlow(
  {
    name: 'generateFirestoreRulesFlow',
    inputSchema: GenerateFirestoreRulesInputSchema,
    outputSchema: GenerateFirestoreRulesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
