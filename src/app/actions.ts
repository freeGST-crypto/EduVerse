"use server";

import { generateFirestoreRules } from "@/ai/flows/generate-firestore-rules";
import { z } from "zod";

const schema = z.object({
  userModelSchema: z.string(),
  parentalControlRequirements: z.string(),
  pointDataRequirements: z.string(),
  communityModulesSchema: z.string(),
  gamificationSchema: z.string(),
  skillShowcaseSchema: z.string(),
  redemptionSchema: z.string(),
  moderationSchema: z.string(),
});

export async function generateRules(prevState: any, formData: FormData) {
  const validatedFields = schema.safeParse({
    userModelSchema: formData.get("userModelSchema"),
    parentalControlRequirements: formData.get("parentalControlRequirements"),
    pointDataRequirements: formData.get("pointDataRequirements"),
    communityModulesSchema: formData.get("communityModulesSchema"),
    gamificationSchema: formData.get("gamificationSchema"),
    skillShowcaseSchema: formData.get("skillShowcaseSchema"),
    redemptionSchema: formData.get("redemptionSchema"),
    moderationSchema: formData.get("moderationSchema"),
  });

  if (!validatedFields.success) {
    return {
      message: "Invalid form data.",
      rules: null,
    };
  }

  try {
    const result = await generateFirestoreRules(validatedFields.data);
    return {
      message: "success",
      rules: result.firestoreRules,
    };
  } catch (e) {
    console.error(e);
    return {
      message: "Failed to generate rules. Please try again.",
      rules: null,
    };
  }
}
