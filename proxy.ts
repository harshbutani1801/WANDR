import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { configured } from "./lib/auth";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (configured) {
    const db = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(values) {
            for (const { name, value } of values)
              request.cookies.set(name, value);
            response = NextResponse.next({ request });
            for (const { name, value, options } of values)
              response.cookies.set(name, value, {
                ...options,
                httpOnly: true,
                sameSite: "lax",
                secure: request.nextUrl.protocol === "https:",
              });
          },
        },
      },
    );
    await db.auth.getUser();
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/verify", "/plan-my-trip"],
};
