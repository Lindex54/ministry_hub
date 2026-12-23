import { environment } from "../config/environment.js";
import { sendEmail } from "./email.service.js";
import { createAccountCreatedEmail } from "./email-templates/account-created.template.js";

/**
 * Prepared for the account-creation workflow, but intentionally not called yet.
 * Wiring this into user creation will happen when account email delivery is enabled.
 */
export function sendAccountCreatedEmail({ email, name, username, temporaryPassword }) {
  const loginUrl = new URL("/login", environment.frontendUrl).toString();
  const content = createAccountCreatedEmail({ name, username, temporaryPassword, loginUrl });

  return sendEmail({
    to: email,
    ...content,
  });
}
