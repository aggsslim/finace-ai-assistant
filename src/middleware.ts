import { NextResponse } from "next/server";

// Simple middleware - auth checking is handled client-side
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
