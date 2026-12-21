import { z } from "zod";

const optionalText = z.string().trim().max(255).optional();
const optionalLocationId = z.union([z.string(), z.number()]).optional();

export const updateMemberProfileBody = z.object({
  preferredName: optionalText,
  primaryPhone: z.string().trim().min(1, "Primary phone number is required.").max(50).optional(),
  alternativePhone: z.string().trim().max(50).optional(),
  email: z.union([
    z.literal(""),
    z.string().trim().email("Enter a valid email address."),
  ]).optional(),
  address: z.string().trim().max(500).optional(),
  districtId: optionalLocationId,
  countyId: optionalLocationId,
  subCountyId: optionalLocationId,
  parishId: optionalLocationId,
  villageId: optionalLocationId,
  emergencyName: optionalText,
  emergencyRelationship: optionalText,
  emergencyPhone: z.string().trim().max(50).optional(),
});
