import { NextResponse } from "next/server";
import * as sceneDB from "@/DB/sceneDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { logBookAction, userCanEditBook } from "@/DB/bookAccessDB";

// GET /api/scenes?bookId=1
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const bookId = searchParams.get("bookId");
  const scenes = await sceneDB.listScenes({ bookId });
  return NextResponse.json(scenes);
}

// POST /api/scenes
export async function POST(req) {
  const user = await getCurrentUser(req);
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await req.json();
  const { bookId, title, background, contentHtml, characters, isStart } = body;
  if (!bookId || !title) {
    return NextResponse.json({ error: "bookId et title sont requis" }, { status: 400 });
  }

  const canEdit =
    user.role === "admin" || (await userCanEditBook({ bookId, userId: user.id }));
  if (!canEdit) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const scene = await sceneDB.createScene({
    bookId,
    title,
    background,
    contentHtml,
    characters,
    isStart,
  });

  await logBookAction({
    bookId,
    userId: user.id,
    log: `Scène "${title}" créée`,
  });

  return NextResponse.json(scene, { status: 201 });
}

// PUT /api/scenes
export async function PUT(req) {
  const user = await getCurrentUser(req);
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await req.json();
  const { id, title, background, contentHtml, characters, isStart } = body;
  if (!id) {
    return NextResponse.json({ error: "id est requis" }, { status: 400 });
  }

  const existing = await sceneDB.readScene(id);
  if (!existing) {
    return NextResponse.json({ error: "Scène introuvable" }, { status: 404 });
  }

  const canEdit =
    user.role === "admin" ||
    (await userCanEditBook({ bookId: existing.book_id, userId: user.id }));
  if (!canEdit) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const scene = await sceneDB.updateScene({
    id,
    title,
    background,
    contentHtml,
    characters,
    isStart,
  });

  await logBookAction({
    bookId: scene.book_id,
    userId: user.id,
    log: `Scène "${title || scene.title}" mise à jour`,
  });

  return NextResponse.json(scene);
}
