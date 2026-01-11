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

jest.mock("@/DB/editorPublisherDB", () => ({
  getAllEditorPublisherAssignments: jest.fn(),
  assignEditorToPublisher: jest.fn(),
  removeEditorFromPublisher: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET, POST, DELETE } from "../editor-publisher/route.js";

describe("editor-publisher API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET returns 403 when not admin", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "editor" });

    await GET({});

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  });

  test("GET returns assignments for admin", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    editorPublisherDB.getAllEditorPublisherAssignments.mockResolvedValueOnce([{ id: 1 }]);

    await GET({});

    expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }]);
  });

  test("POST creates assignment", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    editorPublisherDB.assignEditorToPublisher.mockResolvedValueOnce({ id: 1 });

    await POST({ json: jest.fn().mockResolvedValue({ editorId: 1, publisherId: 2 }) });

    expect(NextResponse.json).toHaveBeenCalledWith({ id: 1 }, { status: 201 });
  });

  test("DELETE removes assignment", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });

    await DELETE({ json: jest.fn().mockResolvedValue({ editorId: 3 }) });

    expect(editorPublisherDB.removeEditorFromPublisher).toHaveBeenCalledWith({ editorId: 3 });
    expect(NextResponse.json).toHaveBeenCalledWith({
      message: "Assignment removed successfully",
    });
  });
});
