/**
 * Only allow redirects to pages on this website (e.g. "/events/123").
 * Blocks "https://evil.com" and "//evil.com" style open redirects.
 */
export function safeRedirect(value: unknown, fallback = "/") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.startsWith("/login") || value.startsWith("/register")) return fallback;
  return value;
}
