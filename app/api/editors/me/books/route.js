import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import * as bookDB from "@/DB/bookDB";

// Get books submitted to the editor's publisher
export async function GET(req) {
  const user = await getCurrentUser(req);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.role !== "editor" && user.role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden. Only editors can access this resource." },
      { status: 403 }
    );
  }

  // Get the publisher assigned to this editor
  const assignment = await editorPublisherDB.getEditorPublisher({
    editorId: user.id,
  });

  if (!assignment) {
    return NextResponse.json([]);
  }

  // Get all books for this publisher
  const books = await bookDB.getBooksByPublisher(assignment.publisher_id);

  return NextResponse.json(books);
}
