import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Every Better Auth endpoint lives under /api/auth/* (sign-up, sign-in,
// sign-out, get-session, GitHub callback, /token and /jwks).
export const { GET, POST } = toNextJsHandler(auth);
