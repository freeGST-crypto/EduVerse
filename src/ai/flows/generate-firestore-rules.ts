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
  Based on the provided user model schema and access requirements, generate Firestore rules.

  User Model Schema:
  {{{userModelSchema}}}

  Parental Control Requirements:
  {{{parentalControlRequirements}}}

  Point Data Requirements:
  {{{pointDataRequirements}}}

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
