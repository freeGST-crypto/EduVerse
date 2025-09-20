"use server";

import { generateFirestoreRules } from "@/ai/flows/generate-firestore-rules";
import { z } from "zod";

const schema = z.object({
  userModelSchema: z.string(),
  parentalControlRequirements: z.string(),
  pointDataRequirements: z.string(),
});

export async function generateRules(prevState: any, formData: FormData) {
  const validatedFields = schema.safeParse({
    userModelSchema: formData.get("userModelSchema"),
    parentalControlRequirements: formData.get("parentalControlRequirements"),
    pointDataRequirements: formData.get("pointDataRequirements"),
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
