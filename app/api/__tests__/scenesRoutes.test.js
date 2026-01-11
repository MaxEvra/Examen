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

jest.mock("@/DB/sceneDB", () => ({
  listScenes: jest.fn(),
  createScene: jest.fn(),
  readScene: jest.fn(),
  updateScene: jest.fn(),
}));

jest.mock("@/DB/bookAccessDB", () => ({
  logBookAction: jest.fn(),
  userCanEditBook: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as sceneDB from "@/DB/sceneDB";
import { logBookAction, userCanEditBook } from "@/DB/bookAccessDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET, POST, PUT } from "../scenes/route.js";

describe("scenes API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET /api/scenes returns list", async () => {
    sceneDB.listScenes.mockResolvedValueOnce([{ id: 1 }]);

    await GET({ url: "http://localhost/api/scenes?bookId=1" });

    expect(sceneDB.listScenes).toHaveBeenCalledWith({ bookId: "1" });
    expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }]);
  });

  test("POST /api/scenes returns 401 when unauthenticated", async () => {
    getCurrentUser.mockResolvedValueOnce(null);

    await POST({ json: jest.fn() });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Non authentifié" },
      { status: 401 }
    );
  });

  test("POST /api/scenes returns 400 when missing fields", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "author" });

    await POST({ json: jest.fn().mockResolvedValue({}) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "bookId et title sont requis" },
      { status: 400 }
    );
  });

  test("POST /api/scenes returns 403 when no access", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "author" });
    userCanEditBook.mockResolvedValueOnce(false);

    await POST({ json: jest.fn().mockResolvedValue({ bookId: 1, title: "T" }) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Accès refusé" },
      { status: 403 }
    );
  });

  test("POST /api/scenes creates scene and logs action", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "author" });
    userCanEditBook.mockResolvedValueOnce(true);
    sceneDB.createScene.mockResolvedValueOnce({ id: 9 });

    await POST({ json: jest.fn().mockResolvedValue({ bookId: 1, title: "T" }) });

    expect(logBookAction).toHaveBeenCalledWith({
      bookId: 1,
      userId: 1,
      log: 'Scène "T" créée',
    });
    expect(NextResponse.json).toHaveBeenCalledWith({ id: 9 }, { status: 201 });
  });

  test("PUT /api/scenes returns 400 when id missing", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "author" });

    await PUT({ json: jest.fn().mockResolvedValue({}) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "id est requis" },
      { status: 400 }
    );
  });

  test("PUT /api/scenes returns 404 when missing", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "author" });
    sceneDB.readScene.mockResolvedValueOnce(null);

    await PUT({ json: jest.fn().mockResolvedValue({ id: 1 }) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Scène introuvable" },
      { status: 404 }
    );
  });

  test("PUT /api/scenes updates scene when authorized", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "author" });
    sceneDB.readScene.mockResolvedValueOnce({ id: 1, book_id: 3, title: "Old" });
    userCanEditBook.mockResolvedValueOnce(true);
    sceneDB.updateScene.mockResolvedValueOnce({ id: 1, book_id: 3, title: "New" });

    await PUT({ json: jest.fn().mockResolvedValue({ id: 1, title: "New" }) });

    expect(logBookAction).toHaveBeenCalledWith({
      bookId: 3,
      userId: 1,
      log: 'Scène "New" mise à jour',
    });
    expect(NextResponse.json).toHaveBeenCalledWith({ id: 1, book_id: 3, title: "New" });
  });
});
