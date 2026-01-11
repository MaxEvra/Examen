import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import { addCollaborator, listCollaborators, logBookAction, removeCollaborator, userCanEditBook } from "@/DB/bookAccessDB";
import { getBookAuthor } from "@/DB/authorBookDB";
import { readUserByEmail, readUser } from "@/DB/userDB";

async function canManageCollaborators(user, bookId) {
  if (!user) return false;
  if (user.role === "admin") return true;
  const owner = await getBookAuthor({ bookId: parseInt(bookId) });
  return owner?.id_author === user.id;
}

// GET /api/books/[id]/collaborators
export async function GET(req, { params }) {
  const user = await getCurrentUser(req);
  const { id: bookId } = await params;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const hasEdit = await userCanEditBook({ bookId, userId: user.id });
  if (!hasEdit && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const collaborators = await listCollaborators({ bookId });
  return NextResponse.json(collaborators);
}

// POST /api/books/[id]/collaborators - add or update collaborator rights
export async function POST(req, { params }) {
  const user = await getCurrentUser(req);
  const { id: bookId } = await params;
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!(await canManageCollaborators(user, bookId))) {
    return NextResponse.json({ error: "Only the owner or an admin can share the book" }, { status: 403 });
  }

  const body = await req.json();
  const permission = "edit";
  let targetUser = null;

  if (body.userId) {
    targetUser = await readUser({ id: body.userId });
  } else if (body.userEmail) {
    targetUser = await readUserByEmail(body.userEmail);
  }

  if (!targetUser) {
    return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
  }
  if (targetUser.role !== "author" && targetUser.role !== "admin") {
    return NextResponse.json({ error: "Seuls les auteurs ou admins peuvent être collaborateurs" }, { status: 400 });
  }


  const collaborator = await addCollaborator({
    bookId,
    userId: targetUser.id,
    permission,
    addedBy: user.id,
  });

  await logBookAction({
    bookId,
    userId: user.id,
    log: `Partage ${permission} accordé à ${targetUser.email}`,
  });

  return NextResponse.json(collaborator, { status: 201 });
}

// DELETE /api/books/[id]/collaborators - remove a collaborator
export async function DELETE(req, { params }) {
  const user = await getCurrentUser(req);
  const { id: bookId } = await params;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!(await canManageCollaborators(user, bookId))) {
    return NextResponse.json({ error: "Only the owner or an admin can remove collaborators" }, { status: 403 });
  }

  const body = await req.json();
  const userId = body.userId;

  if (!userId) {
    return NextResponse.json({ error: "userId requis" }, { status: 400 });
  }

  await removeCollaborator({ bookId, userId });

  await logBookAction({
    bookId,
    userId: user.id,
    log: `Accès retiré pour l'utilisateur ${userId}`,
  });

  return NextResponse.json({ message: "Collaborateur supprimé" });
}
