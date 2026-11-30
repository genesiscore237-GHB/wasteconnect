import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { env } from "./env";
import { getDb } from "./server/db";
import { authenticateCredentials } from "./server/auth/service";

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  tenantCode: z.string().trim().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "WasteConnect",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Mot de passe", type: "password" },
        tenantCode: { label: "Code tenant", type: "text" },
      },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const result = await authenticateCredentials({
          db: getDb(),
          tenantCode: parsed.data.tenantCode,
          email: parsed.data.email,
          password: parsed.data.password,
        });

        if (!result.ok) return null;

        return {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          tenantId: result.tenant.id,
          tenantCode: result.tenant.code,
          role: result.user.role,
          sessionId: result.session.id,
          sessionToken: result.sessionToken,
          tokenVersion: result.user.tokenVersion,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user && "tenantId" in user) {
        token.tenantId = user.tenantId;
        token.tenantCode = user.tenantCode;
        token.role = user.role;
        token.sessionId = user.sessionId;
        token.sessionToken = user.sessionToken;
        token.tokenVersion = user.tokenVersion;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        const claims = token as typeof token & {
          tenantId?: string;
          tenantCode?: string;
          role?: string;
          sessionId?: string;
          sessionToken?: string;
          tokenVersion?: number;
        };
        session.user.id = token.sub ?? "";
        session.user.tenantId = claims.tenantId ?? "";
        session.user.tenantCode = claims.tenantCode ?? "";
        session.user.role = claims.role ?? "";
        session.user.sessionId = claims.sessionId ?? "";
        session.user.sessionToken = claims.sessionToken ?? "";
        session.user.tokenVersion = claims.tokenVersion ?? 0;
      }
      return session;
    },
  },
});
