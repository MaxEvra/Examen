import { NextResponse } from "next/server";
import * as bookDB from "@/DB/bookDB";
import * as authorBookDB from "@/DB/authorBookDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { logBookAction } from "@/DB/bookAccessDB";

// Get all books
export async function GET() {
  const books = await bookDB.getAllBooksWithAuthor();
  return NextResponse.json(books);
};

// Create a new book
export async function POST(req) {
  const user = await getCurrentUser(req);
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }
  const body = await req.json();

  const book = await bookDB.createBook(body);

  // If the user is an author, automatically assign them to the book
  if (user && (user.role === "author" || user.role === "admin")) {
    await authorBookDB.assignAuthorToBook({
      authorId: user.id,
      bookId: book.id,
    });
  }

  await logBookAction({
    bookId: book.id,
    userId: user.id,
    log: "Livre créé",
  });

  return NextResponse.json(book, { status: 201 });
};
