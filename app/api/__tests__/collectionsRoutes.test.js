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

jest.mock("@/DB/collectionDB", () => ({
  getAllCollections: jest.fn(),
  getCollectionsByPublisher: jest.fn(),
  createCollection: jest.fn(),
  deleteCollection: jest.fn(),
  readCollection: jest.fn(),
}));

jest.mock("@/DB/editorPublisherDB", () => ({
  getEditorPublisher: jest.fn(),
}));

jest.mock("@/DB/bookDB", () => ({
  readBook: jest.fn(),
}));

jest.mock("@/DB/authorBookDB", () => ({
  getBookAuthor: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as collectionDB from "@/DB/collectionDB";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import * as bookDB from "@/DB/bookDB";
import * as authorBookDB from "@/DB/authorBookDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET, POST, DELETE } from "../collections/route.js";

describe("collections API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/collections", () => {
    test("returns 401 when unauthenticated", async () => {
      getCurrentUser.mockResolvedValueOnce(null);

      await GET({});

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Non authentifié" },
        { status: 401 }
      );
    });

    test("returns all collections for admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });
      collectionDB.getAllCollections.mockResolvedValueOnce([{ id: 1 }]);

      await GET({});

      expect(collectionDB.getAllCollections).toHaveBeenCalled();
      expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }]);
    });

    test("returns 403 for non-editor non-admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 2, role: "author" });

      await GET({});

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Accès refusé" },
        { status: 403 }
      );
    });

    test("returns collections for editor with assignment", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 3, role: "editor" });
      editorPublisherDB.getEditorPublisher.mockResolvedValueOnce({ publisher_id: 9 });
      collectionDB.getCollectionsByPublisher.mockResolvedValueOnce([{ id: 2 }]);

      await GET({});

      expect(collectionDB.getCollectionsByPublisher).toHaveBeenCalledWith(9);
      expect(NextResponse.json).toHaveBeenCalledWith([{ id: 2 }]);
    });
  });

  describe("POST /api/collections", () => {
    test("returns 401 when unauthenticated", async () => {
      getCurrentUser.mockResolvedValueOnce(null);

      await POST({ json: jest.fn() });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Non authentifié" },
        { status: 401 }
      );
    });

    test("returns 403 for non-editor non-admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 2, role: "author" });

      await POST({ json: jest.fn() });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Accès refusé" },
        { status: 403 }
      );
    });

    test("returns 400 when name is missing", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 3, role: "admin" });

      await POST({ json: jest.fn().mockResolvedValue({}) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "name est requis" },
        { status: 400 }
      );
    });

    test("returns 404 when book does not exist", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 3, role: "admin" });
      bookDB.readBook.mockResolvedValueOnce(null);

      await POST({
        json: jest.fn().mockResolvedValue({ name: "Test", bookId: 12 }),
      });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Livre introuvable" },
        { status: 404 }
      );
    });

    test("creates collection for editor and book", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 4, role: "editor" });
      editorPublisherDB.getEditorPublisher.mockResolvedValueOnce({ publisher_id: 5 });
      bookDB.readBook.mockResolvedValueOnce({ id: 8, publisher_id: 5 });
      authorBookDB.getBookAuthor.mockResolvedValueOnce({ id_author: 7 });
      collectionDB.createCollection.mockResolvedValueOnce({ id: 99 });

      await POST({
        json: jest.fn().mockResolvedValue({ name: "Test", bookId: 8 }),
      });

      expect(collectionDB.createCollection).toHaveBeenCalledWith({
        name: "Test",
        id_author: 7,
        id_book: 8,
        publisher_id: 5,
      });
      expect(NextResponse.json).toHaveBeenCalledWith({ id: 99 }, { status: 201 });
    });
  });

  describe("DELETE /api/collections", () => {
    test("returns 401 when unauthenticated", async () => {
      getCurrentUser.mockResolvedValueOnce(null);

      await DELETE({ json: jest.fn() });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Non authentifié" },
        { status: 401 }
      );
    });

    test("returns 400 when id and name missing", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });

      await DELETE({ json: jest.fn().mockResolvedValue({}) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "id est requis" },
        { status: 400 }
      );
    });

    test("deletes by name when authorized editor", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 2, role: "editor" });
      editorPublisherDB.getEditorPublisher.mockResolvedValueOnce({ publisher_id: 3 });
      collectionDB.getAllCollections.mockResolvedValueOnce([
        { id: 1, name: "A", publisher_id: 3 },
        { id: 2, name: "A", publisher_id: 3 },
      ]);

      await DELETE({ json: jest.fn().mockResolvedValue({ name: "A" }) });

      expect(collectionDB.deleteCollection).toHaveBeenCalledWith({ id: 1 });
      expect(collectionDB.deleteCollection).toHaveBeenCalledWith({ id: 2 });
      expect(NextResponse.json).toHaveBeenCalledWith({ message: "Collection supprimée" });
    });

    test("returns 404 when collection id missing", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });
      collectionDB.readCollection.mockResolvedValueOnce(null);

      await DELETE({ json: jest.fn().mockResolvedValue({ id: 99 }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Collection introuvable" },
        { status: 404 }
      );
    });
  });
});
