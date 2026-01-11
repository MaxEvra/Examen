import { NextResponse } from "next/server";
import { getCurrentUser } from "@/api/auth/me/route";
import * as editorPublisherDB from "@/DB/editorPublisherDB";

// Get the publisher assigned to the current editor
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

  const assignment = await editorPublisherDB.getEditorPublisher({
    editorId: user.id,
  });

  if (!assignment) {
    return NextResponse.json(
      { error: "No publisher assigned to this editor" },
      { status: 404 }
    );
  }

  return NextResponse.json(assignment);
}
