import { NextResponse } from "next/server";
import * as userDB from "@/DB/userDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { query } from "@/DB/database";

// Approve or reject an editor request
export async function PATCH(req, context) {
  const user = await getCurrentUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const { action } = await req.json();

  if (!action || (action !== "approve" && action !== "reject")) {
    return NextResponse.json(
      { error: "Invalid action. Use 'approve' or 'reject'." },
      { status: 400 }
    );
  }

  try {
    if (action === "approve") {
      const CIPE_STUDIO_ID = 1;

      // Approve: set isActive to true
      await userDB.updateUser({ id: parseInt(id), isActive: true });

      // Lier automatiquement l'éditeur à Cipe Studio
      await query(
        'INSERT INTO editor_publisher (editor_id, publisher_id) VALUES ($1, $2) ON CONFLICT (editor_id) DO NOTHING',
        [parseInt(id), CIPE_STUDIO_ID]
      );

      return NextResponse.json({
        message: "Editor request approved successfully and linked to Cipe Studio",
      });
    } else {
      // Reject: delete the user account
      await userDB.deleteUser({ id: parseInt(id) });
      return NextResponse.json({
        message: "Editor request rejected and account deleted",
      });
    }
  } catch (error) {
    console.error('Error processing editor request:', error);
    return NextResponse.json(
      { error: error.message || "Failed to process request" },
      { status: 500 }
    );
  }
}
