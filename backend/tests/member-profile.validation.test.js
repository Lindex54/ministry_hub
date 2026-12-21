import test from "node:test";
import assert from "node:assert/strict";
import { updateMemberProfileBody } from "../src/modules/member-portal/member-profile.validation.js";

test("accepts member-editable profile fields", () => {
  const result = updateMemberProfileBody.safeParse({
    preferredName: "Grace",
    primaryPhone: "0772000000",
    email: "grace@example.com",
    districtId: "12",
    emergencyName: "Sarah Namuli",
  });

  assert.equal(result.success, true);
});

test("does not expose administrator-controlled membership fields", () => {
  const result = updateMemberProfileBody.parse({
    primaryPhone: "0772000000",
    membershipNumber: "CHANGED",
    status: "Inactive",
    branch: "Another Branch",
    ministries: ["Administration"],
  });

  assert.deepEqual(result, { primaryPhone: "0772000000" });
});

test("rejects invalid profile contact details", () => {
  assert.equal(updateMemberProfileBody.safeParse({ email: "not-an-email" }).success, false);
  assert.equal(updateMemberProfileBody.safeParse({ primaryPhone: "" }).success, false);
});
