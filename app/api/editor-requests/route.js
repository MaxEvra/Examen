import { NextResponse } from "next/server";
import { query } from "@/DB/database";
import { getCurrentUser } from "@/api/auth/me/route";

// Get all pending editor requests
export async function GET(req) {
  const user = await getCurrentUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  const { rows } = await query(
    `SELECT id, name, firstname, email, role, isactive, isAgemajor
     FROM users
     WHERE role = 'editor' AND isactive = false
     ORDER BY id DESC`
  );

  return NextResponse.json(rows);
}
