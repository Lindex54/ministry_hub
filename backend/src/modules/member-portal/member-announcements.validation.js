import { z } from "zod";

export const memberAnnouncementParams = z.object({
  id: z.coerce.number().int().positive(),
});

export const memberCommunicationPreferencesBody = z.object({
  emailEnabled: z.boolean(),
  smsEnabled: z.boolean(),
});
