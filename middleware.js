import { NextResponse } from "next/server";

// Forwards the request pathname so the root layout can render
// <html lang="..."> based on the active locale (server-side).
export function middleware(request) {
  const response = NextResponse.next();
  response.headers.set("x-pathname", request.nextUrl.pathname);
  return response;
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico|images|logo.png|icon.png).*)",
};
