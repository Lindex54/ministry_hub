import bcrypt from "bcryptjs";
import { closeDatabase } from "../config/database.js";
import { createRole, listRoles } from "../modules/users/role.model.js";
import {
  createUser,
  findUserByEmail,
  findUserByUsername,
  updateUser,
} from "../modules/users/user.model.js";

const NAME = process.env.CHURCH_ADMIN_NAME ?? "Church Administrator";
const USERNAME = process.env.CHURCH_ADMIN_USERNAME;
const EMAIL = process.env.CHURCH_ADMIN_EMAIL;
const PASSWORD = process.env.CHURCH_ADMIN_PASSWORD;

function requireValue(value, variableName) {
  if (!value?.trim()) {
    throw new Error(`${variableName} is required.`);
  }
  return value.trim();
}

async function run() {
  const username = requireValue(USERNAME, "CHURCH_ADMIN_USERNAME");
  const email = requireValue(EMAIL, "CHURCH_ADMIN_EMAIL").toLowerCase();
  const password = requireValue(PASSWORD, "CHURCH_ADMIN_PASSWORD");

  if (password.length < 8) {
    throw new Error("CHURCH_ADMIN_PASSWORD must contain at least 8 characters.");
  }

  const roles = await listRoles();
  let role = roles.find((item) => item.name === "Church Administrator");

  if (!role) {
    role = await createRole({
      name: "Church Administrator",
      description: "Church-wide oversight of branches, staff access, people, services, communication, and reports.",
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

  if (existing) {
    const user = await updateUser(existing.id, data);
    console.log(`[seed] Updated church administrator: ${user.username} (#${user.id})`);
    return;
  }

  const user = await createUser(data);
  console.log(`[seed] Created church administrator: ${user.username} (#${user.id})`);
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
