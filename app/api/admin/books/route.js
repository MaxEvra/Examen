import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import * as bookDB from "@/DB/bookDB";

// GET /api/admin/books - Admin only
export async function GET(req) {
  const user = await getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Acces refuse - Administrateur uniquement" }, { status: 403 });
  }

  const books = await bookDB.getAllBooksWithAuthor();
  return NextResponse.json(books);
}
