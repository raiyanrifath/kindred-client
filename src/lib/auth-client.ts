"use client";

import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Browser-side Better Auth client. It talks to /api/auth/* on the same
 * website, so no base URL is needed. jwtClient() adds authClient.token(),
 * which returns a short-lived JWT for calling the Express API.
 */
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const { useSession, signIn, signUp, signOut } = authClient;
