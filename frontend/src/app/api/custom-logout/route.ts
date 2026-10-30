import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();

  // Hapus semua cookie NextAuth secara server-side (penting untuk __Secure- cookies di HTTPS)
  const nextAuthCookies = [
    "next-auth.session-token",
    "__Secure-next-auth.session-token",
    "next-auth.csrf-token",
    "__Host-next-auth.csrf-token",
    "next-auth.callback-url",
    "__Secure-next-auth.callback-url",
  ];

  nextAuthCookies.forEach((name) => {
    try {
      cookieStore.delete(name);
    } catch (_) {}
  });

  const response = NextResponse.json({ success: true });

  // Hapus juga via response headers sebagai fallback
  nextAuthCookies.forEach((name) => {
    response.cookies.set(name, "", {
      expires: new Date(0),
      path: "/",
      httpOnly: true,
      sameSite: "lax",
    });
  });

  return response;
}
