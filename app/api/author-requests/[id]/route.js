import { NextResponse } from "next/server";
import * as userDB from "@/DB/userDB";
import { getCurrentUser } from "@/api/auth/me/route";

// Approve or reject an author request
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
      // Approve: set isActive to true
      await userDB.updateUser({ id: parseInt(id), isActive: true });
      return NextResponse.json({
        message: "Author request approved successfully",
      });
    } else {
      // Reject: delete the user account
      await userDB.deleteUser({ id: parseInt(id) });
      return NextResponse.json({
        message: "Author request rejected and account deleted",
      });
    }
  } catch (error) {
    console.error('Error processing author request:', error);
    return NextResponse.json(
      { error: error.message || "Failed to process request" },
      { status: 500 }
    );
  }
}
