import { NextResponse } from "next/server";
import { query } from "@/DB/database";
import { getCurrentUser } from "@/api/auth/me/route";
import { logBookAction, userCanEditBook } from "@/DB/bookAccessDB";

// GET /api/books/[id]/story-flow - Récupérer le story flow d'un livre
export async function GET(req, context) {
  try {
    const { id } = await context.params;

    const { rows } = await query(
      "SELECT story_flow FROM book WHERE id = $1",
      [parseInt(id)]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Livre non trouvé" }, { status: 404 });
    }

    return NextResponse.json({ storyFlow: rows[0].story_flow || null });
  } catch (error) {
    console.error("Error in GET /api/books/[id]/story-flow:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT /api/books/[id]/story-flow - Sauvegarder le story flow
export async function PUT(req, context) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();

    const canEdit =
      user.role === "admin" ||
      (await userCanEditBook({ bookId: parseInt(id), userId: user.id }));
    if (!canEdit) {
      return NextResponse.json(
        { error: "Non autorisé - vous devez être l'auteur ou collaborateur du livre" },
        { status: 403 }
      );
    }

    await query(
      "UPDATE book SET story_flow = $1, updated_at = NOW() WHERE id = $2",
      [JSON.stringify(body.storyFlow), parseInt(id)]
    );

    await logBookAction({
      bookId: parseInt(id),
      userId: user.id,
      log: "Story flow mis à jour",
    });

    return NextResponse.json({
      message: "Story flow sauvegardé avec succès",
      storyFlow: body.storyFlow,
    });
  } catch (error) {
    console.error("Error in PUT /api/books/[id]/story-flow:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
