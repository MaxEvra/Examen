// middleware.js
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

// Les routes accessibles sans être connecté
const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/",
  "/author/login",
  "/author/register",
  "/editor/login",
  "/editor/register",
  "/admin/login",
  "/admin/register"
];

// Helper : savoir si une route est publique
function isPublicPath(pathname) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );
}

async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload; // { sub, email, role, ... }
  } catch {
    return null;
  }
}

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const isStaticFile = /\.[a-zA-Z0-9]+$/.test(pathname);

  // 1️⃣ Ne PAS protéger les fichiers statiques ni les routes API
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/docs") ||
    pathname.startsWith("/api/spec") ||
    pathname.startsWith("/favicon.ico") ||
    isStaticFile
  ) {
    return NextResponse.next();
  }

  // 2️⃣ Pages publiques -> on laisse passer
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  // 3️⃣ Vérifier le token pour toutes les autres pages
  const token = req.cookies.get("session")?.value;
  const payload = await verifyToken(token);

  // Pas de session ou token invalide -> login
  if (!payload) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 4️⃣ Règles spéciales basées sur le rôle
  if (pathname.startsWith("/admin")) {
    // Routes admin -> role doit être "admin"
    if (payload.role !== "admin") {
      const homeUrl = new URL("/books", req.url);
      return NextResponse.redirect(homeUrl);
    }
  } else if (pathname.startsWith("/author")) {
    // Routes author -> role doit être "author" ou "admin"
    const isAuthorEditorPage = pathname.startsWith("/author/edition") || pathname.startsWith("/author/flow") || pathname.startsWith("/author/my-books/");
    if (
      payload.role !== "author" &&
      payload.role !== "admin" &&
      !(isAuthorEditorPage && payload.role === "editor")
    ) {
      const homeUrl = new URL("/books", req.url);
      return NextResponse.redirect(homeUrl);
    }
  }

  // 5️⃣ Sinon, accès autorisé
  return NextResponse.next();
}

// Matcher : appliquer le middleware sur toutes les pages,
// mais on filtre déjà les /api et /_next dans la fonction.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
