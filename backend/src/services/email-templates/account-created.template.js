function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function createAccountCreatedEmail({ name, username, temporaryPassword, loginUrl }) {
  const safeName = escapeHtml(name || "there");
  const safeUsername = escapeHtml(username);
  const safePassword = escapeHtml(temporaryPassword);
  const safeLoginUrl = escapeHtml(loginUrl);

  return {
    subject: "Your Ministry Hub account is ready",
    text: [
      `Hello ${name || "there"},`,
      "",
      "A Ministry Hub account has been created for you.",
      `Username: ${username}`,
      `Temporary password: ${temporaryPassword}`,
      `Sign in: ${loginUrl}`,
      "",
      "For your security, change this temporary password after signing in.",
      "If you were not expecting this account, contact your church administrator.",
    ].join("\n"),
    html: `
      <div style="margin:0;background:#f4f7fb;padding:32px 16px;font-family:Arial,sans-serif;color:#17243b">
        <div style="max-width:600px;margin:0 auto;overflow:hidden;border:1px solid #dbe4f0;border-radius:16px;background:#ffffff">
          <div style="background:#147ddb;padding:24px 28px;color:#ffffff">
            <p style="margin:0;font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.85">Ministry Hub</p>
            <h1 style="margin:8px 0 0;font-size:24px">Your account is ready</h1>
          </div>
          <div style="padding:28px">
            <p style="margin:0 0 16px">Hello ${safeName},</p>
            <p style="margin:0 0 20px;line-height:1.6">A Ministry Hub account has been created for you. Use the temporary details below for your first sign-in.</p>
            <div style="border:1px solid #dbe4f0;border-radius:12px;background:#f8fafc;padding:18px">
              <p style="margin:0 0 10px"><strong>Username:</strong> ${safeUsername}</p>
              <p style="margin:0"><strong>Temporary password:</strong> ${safePassword}</p>
            </div>
            <a href="${safeLoginUrl}" style="display:inline-block;margin-top:22px;border-radius:10px;background:#299fff;padding:12px 20px;color:#08101f;text-decoration:none;font-weight:700">Sign in to Ministry Hub</a>
            <p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:#60708a">For your security, change this temporary password after signing in. If you were not expecting this account, contact your church administrator.</p>
          </div>
        </div>
      </div>
    `,
  };
}
