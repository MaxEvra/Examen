import { NextResponse } from "next/server";
import * as publisherDB from "@/DB/publisherDB";
import { getCurrentUser } from "@/api/auth/me/route";

// Get all publishers
export async function GET() {
  const publishers = await publisherDB.getAllPublishers();
  return NextResponse.json(publishers);
};

// Create a new publisher (admin only)
export async function POST(req) {
  const user = await getCurrentUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  const body = await req.json();

  if (!body.name) {
    return NextResponse.json(
      { error: "Publisher name is required" },
      { status: 400 }
    );
  }

  const publisher = await publisherDB.createPublisher(body);
  return NextResponse.json(publisher, { status: 201 });
};
