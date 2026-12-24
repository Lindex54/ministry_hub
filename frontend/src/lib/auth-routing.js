const ROLE_LANDING_PAGES = [
  { roles: ["member"], path: "/member/dashboard" },
  { roles: ["evangelist", "evangelism"], path: "/evangelism" },
  { roles: ["follow-up worker", "follow up worker", "church worker"], path: "/follow-ups" },
  { roles: ["communications officer", "communications"], path: "/communications" },
  { roles: ["membership officer", "membership"], path: "/members" },
  { roles: ["church administrator", "church admin"], path: "/church-admin/dashboard" },
  { roles: ["branch administrator", "branch admin"], path: "/branch-admin/dashboard" },
  { roles: ["registration usher", "registration user"], path: "/registration-usher/dashboard" },
  { roles: ["administrator", "admin", "pastor", "senior pastor", "branch pastor"], path: "/admin/dashboard" },
];

export function getPostLoginPath(user) {
  const role = user?.role?.trim().toLowerCase() ?? "";
  const match = ROLE_LANDING_PAGES.find((entry) => entry.roles.includes(role));
  return match?.path ?? "/admin/dashboard";
}
