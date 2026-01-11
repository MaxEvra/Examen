import { NextResponse } from "next/server";
import * as characterDB from "@/DB/characterDB";
import { getCurrentUser } from "@/api/auth/me/route";

// Get a character by ID
export async function GET(req, { params }) {
  const user = await getCurrentUser(req);
  const userId = user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Non authentifie" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const character = await characterDB.readUserCharacterById(parseInt(id));
    if (!character || character.user_id !== parseInt(userId)) {
      return NextResponse.json({ error: "Personnage non trouve ou acces refuse" }, { status: 404 });
    }
    return NextResponse.json(character, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la recuperation du personnage:", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}

// Update a character by ID
export async function PUT(req, { params }) {
  const user = await getCurrentUser(req);
  const userId = user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Non authentifie" }, { status: 401 });
  }

  const { id } = await params;

  let name,
    skinIndex,
    shirtIndex,
    pantsIndex,
    eyeIndex,
    mouthIndex,
    hairIndex,
    skinUrl,
    shirtUrl,
    pantsUrl,
    eyeUrl,
    mouthUrl,
    hairUrl;

  try {
    ({
      name,
      skinIndex,
      shirtIndex,
      pantsIndex,
      eyeIndex,
      mouthIndex,
      hairIndex,
      skinUrl,
      shirtUrl,
      pantsUrl,
      eyeUrl,
      mouthUrl,
      hairUrl,
    } = await req.json());
  } catch (jsonError) {
    console.error("Erreur de parsing JSON lors de la mise a jour du personnage:", jsonError);
    return NextResponse.json({ error: "Format de donnees invalide." }, { status: 400 });
  }

  if (
    !name ||
    skinIndex === undefined ||
    shirtIndex === undefined ||
    pantsIndex === undefined ||
    eyeIndex === undefined ||
    mouthIndex === undefined ||
    hairIndex === undefined
  ) {
    return NextResponse.json({ error: "Donnees de personnage manquantes" }, { status: 400 });
  }

  try {
    const existingCharacter = await characterDB.readUserCharacterById(parseInt(id));
    if (!existingCharacter || existingCharacter.user_id !== parseInt(userId)) {
      return NextResponse.json({ error: "Personnage non trouve ou acces refuse" }, { status: 404 });
    }

    await characterDB.updateUserCharacter({
      id: parseInt(id),
      name,
      skinIndex,
      shirtIndex,
      pantsIndex,
      eyeIndex,
      mouthIndex,
      hairIndex,
      skinUrl,
      shirtUrl,
      pantsUrl,
      eyeUrl,
      mouthUrl,
      hairUrl,
    });
    return NextResponse.json({ message: "Personnage mis a jour" }, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la mise a jour du personnage:", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}

// Delete a character by ID
export async function DELETE(req, { params }) {
  const user = await getCurrentUser(req);
  const userId = user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Non authentifie" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const existingCharacter = await characterDB.readUserCharacterById(parseInt(id));
    if (!existingCharacter || existingCharacter.user_id !== parseInt(userId)) {
      return NextResponse.json({ error: "Personnage non trouve ou acces refuse" }, { status: 404 });
    }

    await characterDB.deleteUserCharacter(parseInt(id));
    return NextResponse.json({ message: "Personnage supprime" }, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la suppression du personnage:", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}
