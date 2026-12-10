import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import type { RoleKey } from "@/lib/labels";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: RoleKey } & DefaultSession["user"];
  }
  interface User {
    role?: RoleKey;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    uid?: string;
    role?: RoleKey;
    checkedAt?: number;
  }
}

class RateLimited extends CredentialsSignin {
  code = "rate_limited";
}

const loginSchema = z.object({ email: z.email().max(120), password: z.string().min(1).max(200) });
const RECHECK_MS = 5 * 60_000;
let DUMMY_HASH: string | undefined;

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const email = parsed.data.email.toLowerCase();
        // 8 attempts per 15 minutes per account.
        if (!rateLimit(`login:${email}`, 8, 15 * 60_000).ok) throw new RateLimited();
        const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
        // Compare against a dummy hash when the user doesn't exist to keep timing uniform.
        const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? (DUMMY_HASH ??= bcrypt.hashSync("timing-equaliser", 12)));
        if (!user || !ok || !user.isActive || user.deletedAt) {
          await prisma.auditLog.create({ data: { action: "auth.login_failed", entity: "user", entityId: user?.id ?? null, meta: { email } } }).catch(() => {});
          return null;
        }
        await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
        await prisma.auditLog.create({ data: { userId: user.id, action: "auth.login", entity: "user", entityId: user.id } });
        return { id: user.id, name: user.name, email: user.email, role: user.role.name as RoleKey };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = user.role;
        token.checkedAt = Date.now();
        return token;
      }
      // Periodically re-validate so deactivated users and role changes take effect without waiting for expiry.
      if (token.uid && Date.now() - (token.checkedAt ?? 0) > RECHECK_MS) {
        try {
          const u = await prisma.user.findUnique({ where: { id: token.uid }, select: { name: true, isActive: true, deletedAt: true, role: { select: { name: true } } } });
          if (!u || !u.isActive || u.deletedAt) return null;
          token.role = u.role.name as RoleKey;
          token.name = u.name;
          token.checkedAt = Date.now();
        } catch {
          /* database briefly unavailable — keep the current session */
        }
      }
      return token;
    },
    session({ session, token }) {
      if (token.uid) session.user.id = token.uid;
      if (token.role) session.user.role = token.role;
      return session;
    },
  },
});
