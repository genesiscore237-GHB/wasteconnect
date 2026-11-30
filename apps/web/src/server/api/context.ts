import type { Session } from "next-auth";
import { auth } from "../../auth";

export interface Context {
  session: Session | null;
}

export async function createContext(): Promise<Context> {
  return { session: await auth() };
}
