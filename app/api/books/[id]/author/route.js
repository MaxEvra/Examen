import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import * as authorBookDB from "@/DB/authorBookDB";

// PUT /api/books/[id]/author - Admin only, reassign author
export async function PUT(req, { params }) {
  const user = await getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Acces refuse - Administrateur uniquement" }, { status: 403 });
  }

  const { id: bookId } = await params;
  const body = await req.json();
  const { authorId } = body;

  if (!authorId) {
    return NextResponse.json({ error: "authorId requis" }, { status: 400 });
  }

  const assignment = await authorBookDB.assignAuthorToBook({
    authorId: parseInt(authorId),
    bookId: parseInt(bookId),
  });

  return NextResponse.json(assignment);
}
