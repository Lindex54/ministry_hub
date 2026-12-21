import { z } from "zod";

export const memberEventParams = z.object({ id: z.coerce.number().int().positive() });
export const memberEventRsvpBody = z.object({ status: z.enum(["Registered", "Declined"]) });
export const memberEventAttendanceBody = z.object({ status: z.enum(["Confirmed", "Unable"]) });
export const memberEventReminderBody = z.object({ enabled: z.boolean() });
