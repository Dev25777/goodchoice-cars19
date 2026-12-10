import type { RoleKey } from "./labels";

/**
 * Role-based access control. This map is the source of truth for what each
 * role may do; it is mirrored into the `roles`/`permissions` tables by the
 * seed script for reporting. Every admin page and server action checks it on
 * the server — hiding a button in the UI is never the only protection.
 */
export const PERMISSIONS = {
  "dashboard.view": "View dashboard",
  "vehicles.read": "View inventory",
  "vehicles.write": "Create and edit vehicles, images, documents",
  "vehicles.publish": "Publish / unpublish and change status",
  "vehicles.feature": "Feature vehicles on the website",
  "vehicles.delete": "Archive (soft delete) vehicles",
  "leads.read": "View leads assigned to me and unassigned leads",
  "leads.read_all": "View every lead",
  "leads.write": "Update lead status, notes and follow-ups",
  "leads.assign": "Assign leads to team members",
  "content.write": "Manage testimonials, FAQs and blog",
  "settings.marketing": "Edit SEO, banners, about text and social links",
  "settings.business": "Edit contact details, address and business hours",
  "users.manage": "Manage team members and roles",
  "audit.read": "View audit log",
} as const;
export type Permission = keyof typeof PERMISSIONS;

const ALL = Object.keys(PERMISSIONS) as Permission[];

export const ROLE_PERMISSIONS: Record<RoleKey, Permission[]> = {
  SUPER_ADMIN: ALL,
  MANAGER: ALL.filter((p) => p !== "users.manage" && p !== "settings.business"),
  SALES_EXECUTIVE: ["dashboard.view", "vehicles.read", "leads.read", "leads.write"],
  INVENTORY_MANAGER: ["dashboard.view", "vehicles.read", "vehicles.write", "vehicles.publish", "vehicles.feature"],
  MARKETING_MANAGER: ["dashboard.view", "vehicles.read", "vehicles.feature", "content.write", "settings.marketing"],
};

export function can(role: RoleKey | undefined | null, perm: Permission): boolean {
  return !!role && ROLE_PERMISSIONS[role]?.includes(perm);
}
