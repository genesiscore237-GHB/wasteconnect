import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      tenantId: string;
      tenantCode: string;
      role: string;
      sessionId: string;
      sessionToken: string;
      tokenVersion: number;
    } & DefaultSession["user"];
  }

  interface User {
    tenantId: string;
    tenantCode: string;
    role: string;
    sessionId: string;
    sessionToken: string;
    tokenVersion: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    tenantId?: string;
    tenantCode?: string;
    role?: string;
    sessionId?: string;
    sessionToken?: string;
    tokenVersion?: number;
  }
}
