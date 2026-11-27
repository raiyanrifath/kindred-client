import "server-only";
import { z } from "zod";

/**
 * Server-only environment variables (never sent to the browser).
 * Validated once when the server starts so a missing value produces a clear
 * message instead of a confusing crash later.
 */
const schema = z.object({
  BETTER_AUTH_SECRET: z
    .string({ error: "BETTER_AUTH_SECRET is required" })
    .min(32, "BETTER_AUTH_SECRET must be at least 32 characters long (generate one, see SETUP_GUIDE.md)")
    .refine(
      (v) => !v.startsWith("replace-this-with"),
      "BETTER_AUTH_SECRET is still the example value from .env.example - generate your own (see SETUP_GUIDE.md)",
    ),
  BETTER_AUTH_URL: z.url({ error: "BETTER_AUTH_URL must be a full URL such as http://localhost:3000" }),
  MONGODB_URI: z
    .string({ error: "MONGODB_URI is required" })
    .regex(/^mongodb(\+srv)?:\/\//, "MONGODB_URI must start with mongodb:// or mongodb+srv://")
    .refine((v) => !v.includes("<db_password>"), "MONGODB_URI still contains <db_password> - replace it with your database user's password")
    .refine(
      (v) => !v.includes("cluster0.abcde.mongodb.net"),
      "MONGODB_URI is still the example value from .env.example - paste your own MongoDB Atlas connection string",
    ),
  MONGODB_DB_NAME: z
    .string()
    .regex(/^[A-Za-z0-9_-]+$/, "MONGODB_DB_NAME may only contain letters, numbers, - and _")
    .default("kindred"),
  GITHUB_CLIENT_ID: z.string().trim().optional().default(""),
  GITHUB_CLIENT_SECRET: z.string().trim().optional().default(""),
});

function load() {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(
      `Invalid or missing environment variables in kindred-client/.env:\n${problems}\n` +
        "Copy .env.example to .env and fill in every value (see SETUP_GUIDE.md).",
    );
  }
  return { ...parsed.data, BETTER_AUTH_URL: parsed.data.BETTER_AUTH_URL.replace(/\/+$/, "") };
}

export const serverEnv = load();

/** GitHub login is only offered when both GitHub values are configured. */
export const isGithubConfigured = Boolean(serverEnv.GITHUB_CLIENT_ID && serverEnv.GITHUB_CLIENT_SECRET);
