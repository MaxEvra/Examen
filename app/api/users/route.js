import { NextResponse } from "next/server";
import * as userDB from "@/DB/userDB";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import { hashPassword } from "@/utils/hashPassword.js";

// Get all users
export async function GET() {
  const users = await userDB.getallUsers();
  return NextResponse.json(users);
};

// Create a new user
export async function POST(req) {
  try {
    const body = await req.json();
    const hash = await hashPassword(body.password);
    const role = body.role || "reader"; // Use role from body, default to 'reader'
    const user = await userDB.createUser({ ...body, hashPassword: hash, role });

    if (role === "editor" && body.publisherId) {
      await editorPublisherDB.assignEditorToPublisher({
        editorId: user.id,
        publisherId: Number(body.publisherId),
      });
    }

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error('Erreur création utilisateur:', error);

    // Erreur de contrainte unique (email déjà existant)
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'Un compte existe déjà avec cette adresse email.' },
        { status: 409 }
      );
    }

    // Autres erreurs
    return NextResponse.json(
      { error: 'Erreur lors de la création du compte.' },
      { status: 500 }
    );
  }
};
