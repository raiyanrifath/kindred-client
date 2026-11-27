import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast, optimistic check that runs before private pages render: if there is
 * no session cookie at all, send the visitor to /login and remember where
 * they wanted to go. The real session check happens on the server in
 * app/(private)/layout.tsx, and the Express API checks the JWT on every call.
 */
export function proxy(request: NextRequest) {
  const target = `${request.nextUrl.pathname}${request.nextUrl.search}`;

  if (getSessionCookie(request)) {
    // Tell the private layout which page was requested, so that if the cookie
    // turns out to be invalid it can still send the user back here after login.
    const headers = new Headers(request.headers);
    headers.set("x-kindred-path", target);
    return NextResponse.next({ request: { headers } });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", target);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/create-event", "/manage-events", "/joined-events", "/profile"],
};
