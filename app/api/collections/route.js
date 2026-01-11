import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import * as collectionDB from "@/DB/collectionDB";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import * as bookDB from "@/DB/bookDB";
import * as authorBookDB from "@/DB/authorBookDB";

// Get collections for current editor (or all for admin)
export async function GET(req) {
  const user = await getCurrentUser(req);

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  if (user.role === "admin") {
    const collections = await collectionDB.getAllCollections();
    return NextResponse.json(collections);
  }

  if (user.role !== "editor") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const assignment = await editorPublisherDB.getEditorPublisher({ editorId: user.id });
  if (!assignment) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const collections = await collectionDB.getCollectionsByPublisher(assignment.publisher_id);
  return NextResponse.json(collections);
}

// Create a collection entry for a book (editor/admin)
export async function POST(req) {
  const user = await getCurrentUser(req);

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  if (user.role !== "editor" && user.role !== "admin") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const body = await req.json();
  const name = body?.name?.trim();
  const bookId = body?.bookId ? Number(body.bookId) : null;

  if (!name) {
    return NextResponse.json(
      { error: "name est requis" },
      { status: 400 }
    );
  }

  let publisherId = body?.publisherId ? Number(body.publisherId) : null;

  if (user.role === "editor") {
    const assignment = await editorPublisherDB.getEditorPublisher({ editorId: user.id });
    if (!assignment) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
    publisherId = assignment.publisher_id;
  }

  let book = null;
  let author = null;
  let authorId = null;

  if (bookId) {
    book = await bookDB.readBook({ id: bookId });
    if (!book) {
      return NextResponse.json({ error: "Livre introuvable" }, { status: 404 });
    }

    if (publisherId && book.publisher_id !== publisherId) {
      return NextResponse.json({ error: "Livre non rattaché à cette maison" }, { status: 403 });
    }

    author = await authorBookDB.getBookAuthor({ bookId });
    authorId = author?.id_author ?? null;
  } else {
    authorId = user.id;
  }

  const collection = await collectionDB.createCollection({
    name,
    id_author: authorId,
    id_book: bookId,
    publisher_id: publisherId ?? book?.publisher_id ?? null,
  });

  return NextResponse.json(collection, { status: 201 });
}

// Remove a book from a collection (editor/admin)
export async function DELETE(req) {
  const user = await getCurrentUser(req);

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  if (user.role !== "editor" && user.role !== "admin") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const body = await req.json();
  const id = Number(body?.id);
  const name = body?.name?.trim();

  if (!id && !name) {
    return NextResponse.json({ error: "id est requis" }, { status: 400 });
  }

  if (name) {
    const assignment =
      user.role === "editor"
        ? await editorPublisherDB.getEditorPublisher({ editorId: user.id })
        : null;

    if (user.role === "editor" && !assignment) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    const collections = await collectionDB.getAllCollections();
    const toDelete = collections.filter((item) => item.name === name);

    if (user.role === "editor") {
      const unauthorized = toDelete.find(
        (item) => item.publisher_id !== assignment.publisher_id
      );
      if (unauthorized) {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
      }
    }

    for (const item of toDelete) {
      await collectionDB.deleteCollection({ id: item.id });
    }

    return NextResponse.json({ message: "Collection supprimée" });
  }

  const collection = await collectionDB.readCollection({ id });
  if (!collection) {
    return NextResponse.json({ error: "Collection introuvable" }, { status: 404 });
  }

  if (user.role === "editor") {
    const assignment = await editorPublisherDB.getEditorPublisher({ editorId: user.id });
    if (!assignment || collection.publisher_id !== assignment.publisher_id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
  }

  await collectionDB.deleteCollection({ id });
  return NextResponse.json({ message: "Livre retiré de la collection" });
}
