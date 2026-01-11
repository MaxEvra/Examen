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

jest.mock("@/DB/bookDB", () => ({
  getAllBooksWithAuthor: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as bookDB from "@/DB/bookDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET } from "../admin/books/route.js";

describe("admin books API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns 403 when not admin", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "author" });

    await GET({});

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Acces refuse - Administrateur uniquement" },
      { status: 403 }
    );
  });

  test("returns books for admin", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    bookDB.getAllBooksWithAuthor.mockResolvedValueOnce([{ id: 1 }]);

    await GET({});

    expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }]);
  });
});
