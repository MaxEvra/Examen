import { NextResponse } from "next/server";
import * as userDB from "@/DB/userDB";
import { getCurrentUser } from "@/api/auth/me/route";

// Approve or reject an admin request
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

  if (action === "approve") {
    await userDB.updateUser({ id, isActive: true });
    return NextResponse.json({
      message: "Admin request approved successfully",
    });
  } else {
    await userDB.deleteUser({ id });
    return NextResponse.json({
      message: "Admin request rejected and account deleted",
    });
  }
}
