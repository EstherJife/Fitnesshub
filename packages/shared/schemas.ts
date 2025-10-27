import { z } from "zod";

// Example: User Profile Schema
export const UserProfileSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  goal: z.string(),
  weight: z.number().optional(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;
