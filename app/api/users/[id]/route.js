import { NextResponse } from "next/server";
import * as userDB from "@/DB/userDB";

// Get a user by ID
export async function GET(_req, context) {
  try {
    const { id } = await context.params;
    const user = await userDB.readUser({ id: parseInt(id) });
    if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
    return NextResponse.json(user);
  } catch (error) {
    console.error('Error in GET /api/users/[id]:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
};

// Update a user by ID
export async function PATCH(req, context) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    await userDB.updateUser({ id: parseInt(id), ...body });
    return NextResponse.json({ message: "Utilisateur mis à jour" });
  } catch (error) {
    console.error('Error in PATCH /api/users/[id]:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
};

// Delete a user by ID
export async function DELETE(_req, context) {
  try {
    const { id } = await context.params;
    await userDB.deleteUser({ id: parseInt(id) });
    return NextResponse.json({ message: "Utilisateur supprimé" });
  } catch (error) {
    console.error('Error in DELETE /api/users/[id]:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
};