import { NextResponse } from "next/server";
import * as minigameDB from "@/DB/minigameDB";
import { getCurrentUser } from "@/api/auth/me/route";

// GET /api/minigames?type=puzzle (type est optionnel)
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const minigames = await minigameDB.listMinigames({ type });
  return NextResponse.json(minigames);
}

// POST /api/minigames (Admin uniquement)
export async function POST(req) {
  const user = await getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Accès refusé - Administrateur uniquement" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const { name, type, description, config } = body;

  if (!name || !type) {
    return NextResponse.json(
      { error: "name et type sont requis" },
      { status: 400 }
    );
  }

  const minigame = await minigameDB.createMinigame({
    name,
    type,
    description,
    config,
  });

  return NextResponse.json(minigame, { status: 201 });
}

// PUT /api/minigames (Admin uniquement)
export async function PUT(req) {
  const user = await getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Accès refusé - Administrateur uniquement" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const { id, name, type, description, config } = body;

  if (!id) {
    return NextResponse.json({ error: "id est requis" }, { status: 400 });
  }

  const existing = await minigameDB.readMinigame(id);
  if (!existing) {
    return NextResponse.json({ error: "Mini-jeu introuvable" }, { status: 404 });
  }

  const minigame = await minigameDB.updateMinigame({
    id,
    name,
    type,
    description,
    config,
  });

  return NextResponse.json(minigame);
}

// DELETE /api/minigames?id=1 (Admin uniquement)
export async function DELETE(req) {
  const user = await getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Accès refusé - Administrateur uniquement" },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "id est requis" }, { status: 400 });
  }

  const existing = await minigameDB.readMinigame(id);
  if (!existing) {
    return NextResponse.json({ error: "Mini-jeu introuvable" }, { status: 404 });
  }

  await minigameDB.deleteMinigame(id);

  return NextResponse.json({ success: true });
}
