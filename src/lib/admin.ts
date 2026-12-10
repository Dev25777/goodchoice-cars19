import "server-only";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/auth";
import { prisma } from "./db";
import { can, type Permission } from "./rbac";
import type { RoleKey } from "./labels";
import type { Prisma } from "@/generated/prisma/client";

export type AdminUser = { id: string; name: string; email: string; role: RoleKey };

/** Require a signed-in admin. Use in every admin page and server action. */
export async function requireUser(): Promise<AdminUser> {
  const session = await auth();
  if (!session?.user?.id || !session.user.role) redirect("/admin/login");
  return { id: session.user.id, name: session.user.name ?? "", email: session.user.email ?? "", role: session.user.role };
}

/** Require a permission; redirects to the access-denied page otherwise. */
export async function requirePermission(perm: Permission): Promise<AdminUser> {
  const user = await requireUser();
  if (!can(user.role, perm)) redirect("/admin/forbidden");
  return user;
}

/** For server actions that return a result instead of redirecting. */
export async function checkPermission(perm: Permission): Promise<AdminUser | null> {
  const session = await auth();
  if (!session?.user?.id || !can(session.user.role, perm)) return null;
  return { id: session.user.id, name: session.user.name ?? "", email: session.user.email ?? "", role: session.user.role };
}

export async function audit(user: AdminUser | null, action: string, entity: string, entityId?: string | null, meta?: Prisma.InputJsonValue) {
  let ip: string | null = null;
  try {
    const h = await headers();
    ip = h.get("cf-connecting-ip") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  } catch {
    /* outside request scope */
  }
  await prisma.auditLog.create({ data: { userId: user?.id ?? null, action, entity, entityId: entityId ?? null, meta: meta ?? undefined, ip } }).catch((e) => console.error("[audit]", e));
}

export type { ActionState } from "./admin-types";
import type { ActionState } from "./admin-types";
export const denied: ActionState = { ok: false, message: "You don't have permission to do that." };
