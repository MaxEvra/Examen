import { NextResponse } from "next/server";
import * as publisherDB from "@/DB/publisherDB";
import { getCurrentUser } from "@/api/auth/me/route";

// Get a publisher by ID
export async function GET(_req, context) {
  const { id } = await context.params;
  const publisher = await publisherDB.readPublisher({ id });
  if (!publisher) {
    return NextResponse.json(
      { error: "Publisher not found" },
      { status: 404 }
    );
  }
  return NextResponse.json(publisher);
};

// Update a publisher by ID (admin only)
export async function PATCH(req, context) {
  const user = await getCurrentUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = await req.json();
  await publisherDB.updatePublisher({ id, ...body });
  return NextResponse.json({ message: "Publisher updated successfully" });
};

// Delete a publisher by ID (admin only)
export async function DELETE(req, context) {
  const user = await getCurrentUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  await publisherDB.deletePublisher({ id });
  return NextResponse.json({ message: "Publisher deleted successfully" });
};
