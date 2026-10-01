import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";

/** Pages only admins and analysts can use. Viewers get a real 403. */
const WRITE_ONLY = ["/inbox/ingest"];

export default withAuth(
  function middleware(req) {
    const path = req.nextUrl.pathname;
    const isWriteOnly = WRITE_ONLY.some((p) => path === p || path.startsWith(`${p}/`));

    if (isWriteOnly && req.nextauth.token?.role === "VIEWER") {
      return NextResponse.rewrite(new URL("/forbidden", req.url), { status: 403 });
    }
    return NextResponse.next();
  },
  { pages: { signIn: "/login" } },
);

/** Every application route needs a session. Signed-out visitors land on /login. */
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/inbox/:path*",
    "/trends/:path*",
    "/ask/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/forbidden",
  ],
};
