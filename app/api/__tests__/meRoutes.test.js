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
  getEditorPublisher: jest.fn(),
}));

jest.mock("@/DB/bookDB", () => ({
  getBooksByPublisher: jest.fn(),
}));

jest.mock("@/DB/bookAccessDB", () => ({
  getEditableBooksForUser: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import * as bookDB from "@/DB/bookDB";
import { getEditableBooksForUser } from "@/DB/bookAccessDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET as getEditorBooks } from "../editors/me/books/route.js";
import { GET as getEditorPublisher } from "../editors/me/publisher/route.js";
import { GET as getAuthorBooks } from "../authors/me/books/route.js";

describe("me API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET /api/editors/me/books returns 401 when unauthenticated", async () => {
    getCurrentUser.mockResolvedValueOnce(null);

    await getEditorBooks({});

    expect(NextResponse.json).toHaveBeenCalledWith({ error: "Unauthorized" }, { status: 401 });
  });

  test("GET /api/editors/me/books returns books for editor", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "editor" });
    editorPublisherDB.getEditorPublisher.mockResolvedValueOnce({ publisher_id: 9 });
    bookDB.getBooksByPublisher.mockResolvedValueOnce([{ id: 2 }]);

    await getEditorBooks({});

    expect(NextResponse.json).toHaveBeenCalledWith([{ id: 2 }]);
  });

  test("GET /api/editors/me/publisher returns 404 when missing", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "editor" });
    editorPublisherDB.getEditorPublisher.mockResolvedValueOnce(null);

    await getEditorPublisher({});

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "No publisher assigned to this editor" },
      { status: 404 }
    );
  });

  test("GET /api/authors/me/books returns 403 for wrong role", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "editor" });

    await getAuthorBooks({});

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Forbidden. Only authors can access their books." },
      { status: 403 }
    );
  });

  test("GET /api/authors/me/books returns editable books", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "author" });
    getEditableBooksForUser.mockResolvedValueOnce([{ id: 3 }]);

    await getAuthorBooks({});

    expect(NextResponse.json).toHaveBeenCalledWith([{ id: 3 }]);
  });
});
