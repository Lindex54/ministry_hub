import bcrypt from "bcryptjs";
import { closeDatabase } from "../config/database.js";
import { listBranches } from "../modules/branches/branch.model.js";
import { createRole, listRoles } from "../modules/users/role.model.js";
import {
  createUser,
  findUserByEmail,
  findUserByUsername,
  setUserBranches,
  updateUser,
} from "../modules/users/user.model.js";

const NAME = process.env.REGISTRATION_USHER_NAME ?? "Ruth Nansubuga";
const USERNAME = process.env.REGISTRATION_USHER_USERNAME;
const EMAIL = process.env.REGISTRATION_USHER_EMAIL;
const PASSWORD = process.env.REGISTRATION_USHER_PASSWORD;
const BRANCH_NAME = process.env.REGISTRATION_USHER_BRANCH ?? "Central Campus";

function requireValue(value, variableName) {
  if (!value?.trim()) throw new Error(`${variableName} is required.`);
  return value.trim();
}

async function run() {
  const username = requireValue(USERNAME, "REGISTRATION_USHER_USERNAME");
  const email = requireValue(EMAIL, "REGISTRATION_USHER_EMAIL").toLowerCase();
  const password = requireValue(PASSWORD, "REGISTRATION_USHER_PASSWORD");
  const branchName = requireValue(BRANCH_NAME, "REGISTRATION_USHER_BRANCH");

  if (password.length < 8) {
    throw new Error("REGISTRATION_USHER_PASSWORD must contain at least 8 characters.");
  }

  const [roles, branches] = await Promise.all([listRoles(), listBranches()]);
  let role = roles.find((item) => item.name === "Registration Usher");
  const branch = branches.find((item) => item.name === branchName);

  if (!branch) throw new Error(`Branch not found: ${branchName}`);

  if (!role) {
    role = await createRole({
      name: "Registration Usher",
      description: "Registers members and visitors and updates contact information for an assigned church branch.",
    });
    console.log(`[seed] Created role: ${role.name} (#${role.id})`);
  }

  const [usernameMatch, emailMatch] = await Promise.all([
    findUserByUsername(username),
    findUserByEmail(email),
  ]);

  if (usernameMatch && emailMatch && usernameMatch.id !== emailMatch.id) {
    throw new Error("The supplied username and email belong to different existing accounts.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = usernameMatch ?? emailMatch;
  const data = {
    name: NAME.trim(),
    username,
    email,
    password_hash: passwordHash,
    role_id: role.id,
    status: "Active",
  };

  const user = existing
    ? await updateUser(existing.id, data)
    : await createUser(data);

  await setUserBranches(user.id, [branch.id]);
  console.log(`[seed] ${existing ? "Updated" : "Created"} registration usher: ${user.username} (#${user.id})`);
  console.log(`[seed] Assigned branch: ${branch.name} (#${branch.id})`);
}

run()
  .then(async () => {
    await closeDatabase();
  })
  .catch(async (error) => {
    console.error("[seed] Failed:", error.message);
    await closeDatabase();
    process.exitCode = 1;
  });
