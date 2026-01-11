import { NextResponse } from "next/server";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import { getCurrentUser } from "@/api/auth/me/route";

// Get all editor-publisher assignments
export async function GET(req) {
  const user = await getCurrentUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  const assignments = await editorPublisherDB.getAllEditorPublisherAssignments();
  return NextResponse.json(assignments);
}

// Assign an editor to a publisher
export async function POST(req) {
  const user = await getCurrentUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  const { editorId, publisherId } = await req.json();

  if (!editorId || !publisherId) {
    return NextResponse.json(
      { error: "editorId and publisherId are required" },
      { status: 400 }
    );
  }

  const assignment = await editorPublisherDB.assignEditorToPublisher({
    editorId,
    publisherId,
  });

  return NextResponse.json(assignment, { status: 201 });
}

// Remove an editor-publisher assignment
export async function DELETE(req) {
  const user = await getCurrentUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  const { editorId } = await req.json();

  if (!editorId) {
    return NextResponse.json(
      { error: "editorId is required" },
      { status: 400 }
    );
  }

  await editorPublisherDB.removeEditorFromPublisher({ editorId });
  return NextResponse.json({ message: "Assignment removed successfully" });
}
