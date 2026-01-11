import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import * as authorBookDB from "@/DB/authorBookDB";
import { getEditableBooksForUser } from "@/DB/bookAccessDB";

// Get books of the current authenticated author
export async function GET(req) {
  const user = await getCurrentUser(req);

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  if (user.role !== "author" && user.role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden. Only authors can access their books." },
      { status: 403 }
    );
  }

  const books = await getEditableBooksForUser(user.id);
  return NextResponse.json(books);
}
