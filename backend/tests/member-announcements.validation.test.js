import test from "node:test";
import assert from "node:assert/strict";
import { memberCommunicationPreferencesBody } from "../src/modules/member-portal/member-announcements.validation.js";

test("requires explicit boolean email and SMS preferences", () => {
  assert.equal(memberCommunicationPreferencesBody.safeParse({ emailEnabled: true, smsEnabled: false }).success, true);
  assert.equal(memberCommunicationPreferencesBody.safeParse({ emailEnabled: "yes", smsEnabled: false }).success, false);
  assert.equal(memberCommunicationPreferencesBody.safeParse({ emailEnabled: true }).success, false);
});
