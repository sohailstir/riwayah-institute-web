import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { institute } from "@/config/institute";
import { connectToDatabase } from "@/lib/db";
import { directorEmails, isAccountsEnabled } from "@/lib/integrations";
import { hashPassword, safeEqual, verifyPassword } from "@/lib/passwords";
import { User, type Role } from "@/models/User";

/**
 * Auth.js v5 with email + password (Credentials) and JWT sessions.
 *
 * Accounts are live only when AUTH_SECRET and MONGODB_URI are both set
 * (see isAccountsEnabled); callers check that flag before calling auth(),
 * so a missing secret never surfaces as an error page.
 *
 * Director bootstrap: if no account exists yet for an address listed in
 * DIRECTOR_EMAILS, signing in with DIRECTOR_INITIAL_PASSWORD (12+ chars)
 * creates the DIRECTOR account once. Remove the variable afterwards.
 */

async function authorizeCredentials(rawEmail: unknown, rawPassword: unknown) {
  if (!isAccountsEnabled()) return null;
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const password = typeof rawPassword === "string" ? rawPassword : "";
  if (!email || !password || password.length > 200) return null;

  await connectToDatabase();
  const isDirectorEmail = directorEmails().includes(email);
  let user = await User.findOne({ email }).select("+passwordHash");

  if (!user) {
    const initial = process.env.DIRECTOR_INITIAL_PASSWORD ?? "";
    if (!isDirectorEmail || initial.length < 12 || !safeEqual(password, initial)) return null;
    user = await User.create({
      name: institute.leadership.academicDirector.name,
      email,
      passwordHash: await hashPassword(password),
      role: "DIRECTOR",
      timezone: institute.timezone,
      active: true,
      mustChangePassword: true,
    });
    console.info("[auth] Director account created from DIRECTOR_INITIAL_PASSWORD.");
  } else if (!user.active || !(await verifyPassword(password, user.passwordHash))) {
    return null;
  }

  const role: Role = isDirectorEmail ? "DIRECTOR" : user.role;
  await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role,
    studentId: user.studentId ?? undefined,
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/portal" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        try {
          return await authorizeCredentials(credentials?.email, credentials?.password);
        } catch (error) {
          console.error("[auth] Sign-in could not be completed:", error instanceof Error ? error.message : "unknown error");
          return null;
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = user.role;
        token.studentId = user.studentId;
      }
      return token;
    },
    session({ session, token }) {
      const role = token.role;
      session.user.id = typeof token.uid === "string" ? token.uid : "";
      session.user.role = role === "DIRECTOR" || role === "FACULTY" ? role : "STUDENT";
      session.user.studentId = typeof token.studentId === "string" ? token.studentId : undefined;
      return session;
    },
  },
});
