import { NextResponse } from "next/server";
import * as bookDB from "@/DB/bookDB";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import * as collectionDB from "@/DB/collectionDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { logBookAction, userCanEditBook } from "@/DB/bookAccessDB";

// GET /api/books/[id]
export async function GET(_req, { params }) {
  const { id } = await params; // params is a promise in app router
  const book = await bookDB.readBook({ id });
  if (!book) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 });
  }
  return NextResponse.json(book);
}

// PUT /api/books/[id] - Update a book
export async function PUT(req, { params }) {
  const user = await getCurrentUser(req);
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  let logMessage = "Métadonnées du livre mises à jour";

  if (user.role === "editor") {
    const assignment = await editorPublisherDB.getEditorPublisher({ editorId: user.id });
    if (!assignment) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    const book = await bookDB.readBook({ id });
    if (!book || book.publisher_id !== assignment.publisher_id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    const inCollection = await collectionDB.isBookInPublisherCollection({
      bookId: Number(id),
      publisherId: assignment.publisher_id,
    });

    if (inCollection) {
      if (body.publisher_id && body.publisher_id !== assignment.publisher_id) {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
      }

      await bookDB.updateBook({ id, ...body });
      if (body.status) {
        logMessage = `Métadonnées du livre mises à jour par l'éditeur (statut: ${body.status})`;
      } else {
        logMessage = "Métadonnées du livre mises à jour par l'éditeur";
      }
    } else {
      const allowedStatuses = new Set(["submitted", "under_review", "accepted", "published", "rejected"]);
      const bodyKeys = Object.keys(body);
      if (bodyKeys.length !== 1 || !("status" in body) || !allowedStatuses.has(body.status)) {
        return NextResponse.json(
          { error: "Seul le statut valide peut être mis à jour par un éditeur." },
          { status: 400 }
        );
      }

      await bookDB.updateBook({ id, status: body.status });
      logMessage = "Statut du livre mis à jour à '" + body.status + "' par l'éditeur";
    }
  } else {
    const canEdit =
      user.role === "admin" || (await userCanEditBook({ bookId: id, userId: user.id }));
    if (!canEdit) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    await bookDB.updateBook({ id, ...body });
  }

  await logBookAction({
    bookId: id,
    userId: user.id,
    log: logMessage,
  });

  return NextResponse.json({ message: "Book updated successfully" });
}

// DELETE /api/books/[id] - Delete a book
export async function DELETE(_req, { params }) {
  const user = await getCurrentUser(_req);
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const canEdit =
    user.role === "admin" || (await userCanEditBook({ bookId: id, userId: user.id }));
  if (!canEdit) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  await bookDB.deleteBook({ id });

  await logBookAction({
    bookId: id,
    userId: user.id,
    log: "Livre supprimé",
  });

  return NextResponse.json({ message: "Book deleted successfully" });
}
