const jsonResponse = () => ({
  cookies: { set: jest.fn() },
});

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body, init = {}) => ({
      ...jsonResponse(),
      body,
      status: init.status,
    })),
  },
}));

jest.mock("@/DB/database", () => ({
  query: jest.fn(),
}));

jest.mock("@/DB/userDB", () => ({
  updateUser: jest.fn(),
  deleteUser: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import { query } from "@/DB/database";
import { updateUser, deleteUser } from "@/DB/userDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET as getAdminRequests } from "../admin-requests/route.js";
import { PATCH as patchAdminRequest } from "../admin-requests/[id]/route.js";
import { GET as getAuthorRequests } from "../author-requests/route.js";
import { PATCH as patchAuthorRequest } from "../author-requests/[id]/route.js";
import { GET as getEditorRequests } from "../editor-requests/route.js";
import { PATCH as patchEditorRequest } from "../editor-requests/[id]/route.js";

describe("requests API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("admin-requests GET returns 403 for non-admin", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "editor" });

    await getAdminRequests({});

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  });

  test("admin-requests GET returns rows for admin", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    query.mockResolvedValueOnce({ rows: [{ id: 1 }] });

    await getAdminRequests({});

    expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }]);
  });

  test("admin-requests PATCH approves", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    const req = { json: jest.fn().mockResolvedValue({ action: "approve" }) };

    await patchAdminRequest(req, { params: Promise.resolve({ id: "1" }) });

    expect(updateUser).toHaveBeenCalledWith({ id: "1", isActive: true });
    expect(NextResponse.json).toHaveBeenCalledWith({
      message: "Admin request approved successfully",
    });
  });

  test("author-requests PATCH rejects", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    const req = { json: jest.fn().mockResolvedValue({ action: "reject" }) };

    await patchAuthorRequest(req, { params: Promise.resolve({ id: "2" }) });

    expect(deleteUser).toHaveBeenCalledWith({ id: 2 });
    expect(NextResponse.json).toHaveBeenCalledWith({
      message: "Author request rejected and account deleted",
    });
  });

  test("editor-requests PATCH approves and inserts assignment", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    const req = { json: jest.fn().mockResolvedValue({ action: "approve" }) };
    query.mockResolvedValueOnce({ rows: [] });

    await patchEditorRequest(req, { params: Promise.resolve({ id: "3" }) });

    expect(updateUser).toHaveBeenCalledWith({ id: 3, isActive: true });
    expect(NextResponse.json).toHaveBeenCalledWith({
      message: "Editor request approved successfully and linked to Cipe Studio",
    });
  });
});
