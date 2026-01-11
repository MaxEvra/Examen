import { NextResponse } from "next/server";
import * as userDB from "@/DB/userDB";
import { comparePassword } from "@/utils/hashPassword";
import { SignJWT } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

// User login
export async function POST(req) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email et mot de passe requis." },
      { status: 400 }
    );
  }

  const user = await userDB.readUserByEmail(email);
  if (!user) {
    return NextResponse.json(
      { error: "Identifiants invalides." },
      { status: 401 }
    );
  }

  const hash = user.hashpassword ?? user.hashPassword;
  const passwordMatches = hash ? await comparePassword(password, hash) : false;

  if (!passwordMatches) {
    return NextResponse.json(
      { error: "Identifiants invalides." },
      { status: 401 }
    );
  }

  // Vérifier que le compte est actif
  if (!user.isactive && !user.isActive) {
    return NextResponse.json(
      { error: "Votre compte est en attente de validation par un administrateur." },
      { status: 403 }
    );
  }

  // 1️⃣ Créer le JWT (session)
  const token = await new SignJWT({
    sub: user.id,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secret);

  // 2️⃣ Nettoyer l'objet user avant de le renvoyer
  const { hashPassword, hashpassword, ...publicUser } = user;

  // 3️⃣ Créer la réponse + mettre le cookie de session
  const res = NextResponse.json({
    message: "Connexion reussie",
    user: publicUser,
  });

  res.cookies.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 24h
  });

  return res;
};
