import "server-only";
import { headers } from "next/headers";
import { auth } from "./auth";

/** Reads and validates the Better Auth session on the server (returns null when logged out). */
export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() });
}
