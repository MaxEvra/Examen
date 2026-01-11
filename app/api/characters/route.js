import { NextResponse } from "next/server";
import * as characterDB from "@/DB/characterDB";
import { getCurrentUser } from "@/api/auth/me/route";

// Create a new character
export async function POST(req) {
  const user = await getCurrentUser(req);
  const userId = user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Non authentifie" }, { status: 401 });
  }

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
    console.error("Erreur de parsing JSON lors de la creation du personnage:", jsonError);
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
    const newCharacter = await characterDB.createUserCharacter({
      userId: parseInt(userId),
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
    return NextResponse.json(newCharacter, { status: 201 });
  } catch (error) {
    console.error("Erreur lors de la creation du personnage:", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}

// List the current user's characters
export async function GET(req) {
  const user = await getCurrentUser(req);
  const userId = user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Non authentifie" }, { status: 401 });
  }

  try {
    const characters = await characterDB.readUserCharacters(parseInt(userId));
    return NextResponse.json(characters, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la recuperation des personnages:", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}
