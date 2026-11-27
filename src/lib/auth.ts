import "server-only";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { authDb } from "./mongodb";
import { isGithubConfigured, serverEnv } from "./server-env";
import { getPasswordProblem, isValidHttpUrl } from "./validation";

/**
 * Better Auth configuration.
 *
 * - Sessions, password hashing and OAuth are handled entirely by Better Auth.
 * - Data lives in MongoDB ("user", "session", "account", "verification", "jwks").
 * - The JWT plugin issues short-lived tokens (GET /api/auth/token) and
 *   publishes the public keys at /api/auth/jwks. The Express API verifies
 *   those tokens with jose - it never sees the session cookie.
 */
export const auth = betterAuth({
  appName: "Kindred",
  baseURL: serverEnv.BETTER_AUTH_URL,
  secret: serverEnv.BETTER_AUTH_SECRET,
  trustedOrigins: [serverEnv.BETTER_AUTH_URL],
  database: mongodbAdapter(authDb),

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: false,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  socialProviders: isGithubConfigured
    ? {
        github: {
          clientId: serverEnv.GITHUB_CLIENT_ID,
          clientSecret: serverEnv.GITHUB_CLIENT_SECRET,
        },
      }
    : {},

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh the session once a day
  },

  hooks: {
    // Server-side password rules: the browser checks them too, but the server
    // must never trust the browser.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = (ctx.body ?? {}) as { name?: unknown; password?: unknown; image?: unknown };

      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (name.length < 2 || name.length > 60) {
        throw new APIError("BAD_REQUEST", { message: "Name must be between 2 and 60 characters." });
      }
      const problem = getPasswordProblem(typeof body.password === "string" ? body.password : "");
      if (problem) throw new APIError("BAD_REQUEST", { message: problem });

      if (body.image !== undefined && body.image !== null && body.image !== "") {
        if (typeof body.image !== "string" || !isValidHttpUrl(body.image)) {
          throw new APIError("BAD_REQUEST", { message: "Photo URL must start with http:// or https://." });
        }
      }
    }),
  },

  plugins: [
    jwt({
      jwks: { keyPairConfig: { alg: "EdDSA", crv: "Ed25519" } },
      jwt: {
        issuer: serverEnv.BETTER_AUTH_URL,
        audience: serverEnv.BETTER_AUTH_URL,
        expirationTime: "15m",
        // Keep the token small: only what the API needs to identify the user.
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image ?? null,
        }),
      },
    }),
    nextCookies(), // must be the last plugin
  ],
});

export type Session = typeof auth.$Infer.Session;
