"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, checkPermission, denied, requireUser, type ActionState } from "@/lib/admin";
import { ROLE_LABELS } from "@/lib/labels";

const password = z.string().min(10, "At least 10 characters").max(200).regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number");
const role = z.enum(Object.keys(ROLE_LABELS) as [keyof typeof ROLE_LABELS]);

export async function createUser(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("users.manage");
  if (!user) return denied;
  const p = z.object({ name: z.string().trim().min(2).max(80), email: z.email().max(120), phone: z.string().max(20).optional(), role, password }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Please check the form.", errors: z.flattenError(p.error).fieldErrors };
  const email = p.data.email.toLowerCase();
  if (await prisma.user.findUnique({ where: { email } })) return { ok: false, message: "A team member with this email already exists." };
  const r = await prisma.role.findUnique({ where: { name: p.data.role } });
  if (!r) return { ok: false, message: "Roles are not set up. Run the seed script." };
  const u = await prisma.user.create({ data: { name: p.data.name, email, phone: p.data.phone || null, roleId: r.id, passwordHash: await bcrypt.hash(p.data.password, 12) } });
  await audit(user, "user.create", "user", u.id, { role: p.data.role });
  revalidatePath("/admin/users");
  return { ok: true, message: `${u.name} added. Share the temporary password securely and ask them to change it.` };
}

export async function updateUser(fd: FormData) {
  const user = await checkPermission("users.manage");
  if (!user) return;
  const id = String(fd.get("id"));
  const op = String(fd.get("op"));
  if (id === user.id && op !== "role") return; // cannot deactivate yourself
  if (op === "toggle") {
    const u = await prisma.user.findUnique({ where: { id } });
    if (!u) return;
    await prisma.user.update({ where: { id }, data: { isActive: !u.isActive } });
    await audit(user, u.isActive ? "user.deactivate" : "user.activate", "user", id);
  }
  if (op === "role") {
    const parsed = role.safeParse(fd.get("role"));
    if (!parsed.success || id === user.id) return;
    const r = await prisma.role.findUnique({ where: { name: parsed.data } });
    if (!r) return;
    await prisma.user.update({ where: { id }, data: { roleId: r.id } });
    await audit(user, "user.role", "user", id, { role: parsed.data });
  }
  revalidatePath("/admin/users");
}

export async function resetPassword(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("users.manage");
  if (!user) return denied;
  const p = password.safeParse(fd.get("password"));
  if (!p.success) return { ok: false, message: p.error.issues[0].message };
  const id = String(fd.get("id"));
  await prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(p.data, 12) } });
  await audit(user, "user.password_reset", "user", id);
  return { ok: true, message: "Password reset." };
}

export async function changeOwnPassword(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser();
  const current = String(fd.get("current") ?? "");
  const p = password.safeParse(fd.get("password"));
  if (!p.success) return { ok: false, message: p.error.issues[0].message };
  if (fd.get("password") !== fd.get("confirm")) return { ok: false, message: "The new passwords don't match." };
  const u = await prisma.user.findUnique({ where: { id: user.id } });
  if (!u || !(await bcrypt.compare(current, u.passwordHash))) return { ok: false, message: "Your current password is incorrect." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(p.data, 12) } });
  await audit(user, "user.password_change", "user", user.id);
  return { ok: true, message: "Password changed." };
}
