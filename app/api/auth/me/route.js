// app/api/auth/me/route.js
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

// 🔹 Helper réutilisable côté serveur
export async function getCurrentUser(req) {
  const token = req.cookies.get("session")?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  } catch (e) {
    return null;
  }
}

// 🔹 Route /api/auth/me (utilisée par ton hook useCurrentUser)
export async function GET(req) {
  const user = await getCurrentUser(req);

  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({ user }, { status: 200 });
}
