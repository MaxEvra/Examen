import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import { listUserCollaborationsForBooks } from "@/DB/bookAccessDB";

// POST /api/books/collaborators-status
export async function POST(req) {
  const user = await getCurrentUser(req);
  if (!user) {
    return NextResponse.json({ error: "Non authentifie" }, { status: 401 });
  }

  const body = await req.json();
  const { bookIds } = body || {};

  if (!Array.isArray(bookIds)) {
    return NextResponse.json({ error: "bookIds requis" }, { status: 400 });
  }

  const rows = await listUserCollaborationsForBooks({
    bookIds: bookIds.map((id) => parseInt(id)),
    userId: user.id,
  });

  return NextResponse.json({
    bookIds: rows.map((row) => row.id_book),
  });
}
