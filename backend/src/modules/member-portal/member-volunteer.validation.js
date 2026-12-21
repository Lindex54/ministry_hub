import { z } from "zod";

export const volunteerAssignmentParams = z.object({
  id: z.coerce.number().int().positive(),
});

export const volunteerNotificationParams = z.object({
  id: z.coerce.number().int().positive(),
});

export const respondToVolunteerAssignmentBody = z.object({
  response: z.enum(["Accepted", "Declined"]),
  note: z.string().trim().max(500).optional().default(""),
});

export const requestVolunteerReplacementBody = z.object({
  reason: z.string().trim().min(3, "Please briefly explain why you need a replacement.").max(500),
});
