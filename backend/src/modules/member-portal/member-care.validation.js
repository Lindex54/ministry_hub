import { z } from "zod";

export const createMemberCareRequestBody = z.object({
  type: z.enum(["Prayer", "Counselling", "Visit"]),
  message: z.string().trim().min(5, "Please provide a little more information.").max(3000),
  visibility: z.enum(["Private", "Prayer Team"]).default("Private"),
  preferredContact: z.string().trim().max(50).optional().default(""),
  preferredDate: z.string().trim().optional().default(""),
});
