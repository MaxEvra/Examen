import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import { getBookLogs, userHasBookAccess } from "@/DB/bookAccessDB";

// GET /api/books/[id]/booksLogs - Retrieve logs for a book
export async function GET(req, { params }) {
  const user = await getCurrentUser(req);
  const { id: bookId } = await params;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const hasAccess = user.role === "admin" || (await userHasBookAccess({ bookId, userId: user.id }));
  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const logs = await getBookLogs({ bookId });
  return NextResponse.json(logs);
}
