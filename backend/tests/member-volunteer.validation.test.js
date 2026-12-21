import test from "node:test";
import assert from "node:assert/strict";
import {
  requestVolunteerReplacementBody, respondToVolunteerAssignmentBody,
} from "../src/modules/member-portal/member-volunteer.validation.js";

test("accepts only supported assignment responses", () => {
  assert.equal(respondToVolunteerAssignmentBody.safeParse({ response: "Accepted" }).success, true);
  assert.equal(respondToVolunteerAssignmentBody.safeParse({ response: "Declined", note: "Unavailable" }).success, true);
  assert.equal(respondToVolunteerAssignmentBody.safeParse({ response: "Completed" }).success, false);
});

test("requires a meaningful replacement reason", () => {
  assert.equal(requestVolunteerReplacementBody.safeParse({ reason: "Traveling" }).success, true);
  assert.equal(requestVolunteerReplacementBody.safeParse({ reason: "" }).success, false);
});
