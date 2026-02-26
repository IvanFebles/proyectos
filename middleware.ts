import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { env } from "@/lib/supabase/env";
import { Role } from "@/lib/types";

const protectedRoutes = ["/dashboard", "/projects", "/invoices", "/fund-provisions"];

const roleAllowedRoutes: Record<Role, string[]> = {
  admin: protectedRoutes,
  empresa: protectedRoutes,
  pm: protectedRoutes,
  clientefinal: protectedRoutes
};

function isProtected(pathname: string) {
  return protectedRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });

  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      }
    }
  });

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user && isProtected(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && ["/login", "/register"].includes(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (user && isProtected(request.nextUrl.pathname)) {
    const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
    const role = profile?.role as Role | undefined;

    if (!role) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const allowed = roleAllowedRoutes[role] ?? [];
    const hasAccess = allowed.some((route) =>
      request.nextUrl.pathname === route || request.nextUrl.pathname.startsWith(`${route}/`)
    );

    if (!hasAccess) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
